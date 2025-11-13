/**
 * Employee Controller
 * Handles all employee-related business logic
 */

const { Employee, Department } = require('../models');
const APIFeatures = require('../utils/apiFeatures');

/**
 * @desc    Get all employees with pagination, search, and filters
 * @route   GET /api/employees
 * @access  Public
 */
const getAllEmployees = async (req, res) => {
  try {
    // Build filter object
    let filter = {};
    
    // Apply search filter
    if (req.query.search) {
      const searchTerm = req.query.search;
      filter.$or = [
        { firstName: { $regex: searchTerm, $options: 'i' } },
        { lastName: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } },
        { jobTitle: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    // Apply department filter
    if (req.query.department) {
      filter.department = req.query.department;
    }

    // Apply job title filter
    if (req.query.jobTitle) {
      filter.jobTitle = { $regex: req.query.jobTitle, $options: 'i' };
    }

    // Apply status filter
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    // Apply location filters
    if (req.query.country) filter.country = req.query.country;
    if (req.query.state) filter.state = req.query.state;
    if (req.query.city) filter.city = req.query.city;

    // Get pagination info
    const features = new APIFeatures(Employee.find(filter), req.query);
    const paginationInfo = await features.getPaginationInfo(Employee, filter);

    // Build query with filters
    const employees = await Employee.find(filter)
      .populate('department', 'name description')
      .populate('supervisor', 'firstName lastName email jobTitle')
      .select('-__v')
      .sort(req.query.sort || 'firstName lastName')
      .skip(paginationInfo.recordsPerPage * (paginationInfo.currentPage - 1))
      .limit(paginationInfo.recordsPerPage);

    res.status(200).json({
      success: true,
      count: employees.length,
      pagination: paginationInfo,
      data: employees
    });
  } catch (error) {
    console.error('Get all employees error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees',
      error: error.message
    });
  }
};

/**
 * @desc    Get single employee by ID
 * @route   GET /api/employees/:id
 * @access  Public
 */
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('department', 'name description')
      .populate('supervisor', 'firstName lastName email jobTitle department')
      .select('-__v');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Get subordinates
    const subordinates = await Employee.find({ 
      supervisor: employee._id, 
      isActive: true 
    })
    .select('firstName lastName email jobTitle')
    .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      data: {
        ...employee.toObject(),
        subordinates,
        subordinateCount: subordinates.length
      }
    });
  } catch (error) {
    console.error('Get employee by ID error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching employee',
      error: error.message
    });
  }
};

/**
 * @desc    Create new employee
 * @route   POST /api/employees
 * @access  Public
 */
const createEmployee = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      jobTitle,
      department,
      supervisor,
      country,
      state,
      city,
      address,
      zipCode,
      joinDate,
      salary,
      dateOfBirth,
      gender,
      emergencyContact
    } = req.body;

    // Check if email already exists
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: 'Employee with this email already exists'
      });
    }

    // Validate department exists
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(400).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Validate supervisor if provided
    if (supervisor) {
      const supervisorExists = await Employee.findById(supervisor);
      if (!supervisorExists) {
        return res.status(400).json({
          success: false,
          message: 'Supervisor not found'
        });
      }
    }

    const employee = await Employee.create({
      firstName,
      lastName,
      email,
      phone,
      jobTitle,
      department,
      supervisor,
      country,
      state,
      city,
      address,
      zipCode,
      joinDate,
      salary,
      dateOfBirth,
      gender,
      emergencyContact
    });

    // Populate department and supervisor
    await employee.populate('department', 'name');
    await employee.populate('supervisor', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee
    });
  } catch (error) {
    console.error('Create employee error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating employee',
      error: error.message
    });
  }
};

/**
 * @desc    Update employee
 * @route   PUT /api/employees/:id
 * @access  Public
 */
const updateEmployee = async (req, res) => {
  try {
    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Check if email is being changed and if it already exists
    if (req.body.email && req.body.email !== employee.email) {
      const existingEmployee = await Employee.findOne({ 
        email: req.body.email.toLowerCase(),
        _id: { $ne: req.params.id }
      });

      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: 'Employee with this email already exists'
        });
      }
    }

    // Validate department if provided
    if (req.body.department) {
      const deptExists = await Department.findById(req.body.department);
      if (!deptExists) {
        return res.status(400).json({
          success: false,
          message: 'Department not found'
        });
      }
    }

    // Validate supervisor if provided
    if (req.body.supervisor) {
      // Check supervisor is not the employee themselves
      if (req.body.supervisor === req.params.id) {
        return res.status(400).json({
          success: false,
          message: 'An employee cannot be their own supervisor'
        });
      }

      const supervisorExists = await Employee.findById(req.body.supervisor);
      if (!supervisorExists) {
        return res.status(400).json({
          success: false,
          message: 'Supervisor not found'
        });
      }
    }

    // Update employee
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    )
    .populate('department', 'name description')
    .populate('supervisor', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: updatedEmployee
    });
  } catch (error) {
    console.error('Update employee error:', error);

    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID'
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating employee',
      error: error.message
    });
  }
};

/**
 * @desc    Delete employee
 * @route   DELETE /api/employees/:id
 * @access  Public
 */
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Check if employee is a supervisor
    const subordinatesCount = await Employee.countDocuments({ 
      supervisor: employee._id 
    });

    if (subordinatesCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete employee. They are supervising ${subordinatesCount} employee(s). Please reassign subordinates first.`
      });
    }

    await employee.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    console.error('Delete employee error:', error);

    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error deleting employee',
      error: error.message
    });
  }
};

/**
 * @desc    Get potential supervisors (excluding the employee)
 * @route   GET /api/employees/supervisors/list
 * @access  Public
 */
const getPotentialSupervisors = async (req, res) => {
  try {
    const { employeeId, departmentId } = req.query;

    let query = { isActive: true };

    // Exclude the employee if ID is provided
    if (employeeId) {
      query._id = { $ne: employeeId };
    }

    // Filter by department if provided
    if (departmentId) {
      query.department = departmentId;
    }

    const supervisors = await Employee.find(query)
      .select('firstName lastName email jobTitle department')
      .populate('department', 'name')
      .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      count: supervisors.length,
      data: supervisors
    });
  } catch (error) {
    console.error('Get potential supervisors error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching potential supervisors',
      error: error.message
    });
  }
};

/**
 * @desc    Get employee statistics
 * @route   GET /api/employees/stats
 * @access  Public
 */
const getEmployeeStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();
    const activeEmployees = await Employee.countDocuments({ isActive: true });
    const inactiveEmployees = totalEmployees - activeEmployees;

    // Get department-wise breakdown
    const departments = await Department.find().select('name');
    const deptBreakdown = await Promise.all(
      departments.map(async (dept) => {
        const count = await Employee.countDocuments({ 
          department: dept._id,
          isActive: true 
        });
        return {
          department: dept.name,
          employeeCount: count
        };
      })
    );

    // Get employees with supervisors vs without
    const withSupervisor = await Employee.countDocuments({ 
      supervisor: { $ne: null },
      isActive: true 
    });
    const withoutSupervisor = activeEmployees - withSupervisor;

    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        withSupervisor,
        withoutSupervisor,
        departmentBreakdown: deptBreakdown.sort((a, b) => b.employeeCount - a.employeeCount)
      }
    });
  } catch (error) {
    console.error('Get employee stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employee statistics',
      error: error.message
    });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getPotentialSupervisors,
  getEmployeeStats
};
