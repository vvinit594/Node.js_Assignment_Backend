/**
 * Department Controller
 * Handles all department-related business logic
 */

const { Department, Employee } = require('../models');
const APIFeatures = require('../utils/apiFeatures');

/**
 * @desc    Get all departments
 * @route   GET /api/departments
 * @access  Public
 */
const getAllDepartments = async (req, res) => {
  try {
    const features = new APIFeatures(Department.find(), req.query)
      .filter()
      .sort()
      .limitFields();

    const departments = await features.query;

    // Get employee count for each department
    const departmentsWithCount = await Promise.all(
      departments.map(async (dept) => {
        const employeeCount = await Employee.countDocuments({ 
          department: dept._id, 
          isActive: true 
        });
        return {
          ...dept.toObject(),
          employeeCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: departmentsWithCount.length,
      data: departmentsWithCount
    });
  } catch (error) {
    console.error('Get all departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching departments',
      error: error.message
    });
  }
};

/**
 * @desc    Get single department by ID
 * @route   GET /api/departments/:id
 * @access  Public
 */
const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('headOfDepartment', 'firstName lastName email jobTitle');

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Get employees in this department
    const employees = await Employee.find({ 
      department: department._id, 
      isActive: true 
    })
    .select('firstName lastName email jobTitle')
    .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      data: {
        ...department.toObject(),
        employees,
        employeeCount: employees.length
      }
    });
  } catch (error) {
    console.error('Get department by ID error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching department',
      error: error.message
    });
  }
};

/**
 * @desc    Create new department
 * @route   POST /api/departments
 * @access  Public
 */
const createDepartment = async (req, res) => {
  try {
    const { name, description, headOfDepartment } = req.body;

    // Check if department already exists
    const existingDept = await Department.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });

    if (existingDept) {
      return res.status(400).json({
        success: false,
        message: 'Department with this name already exists'
      });
    }

    const department = await Department.create({
      name,
      description,
      headOfDepartment,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    console.error('Create department error:', error);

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
      message: 'Error creating department',
      error: error.message
    });
  }
};

/**
 * @desc    Update department
 * @route   PUT /api/departments/:id
 * @access  Public
 */
const updateDepartment = async (req, res) => {
  try {
    const { name, description, headOfDepartment, isActive } = req.body;

    let department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Check if new name already exists (excluding current department)
    if (name && name !== department.name) {
      const existingDept = await Department.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: req.params.id }
      });

      if (existingDept) {
        return res.status(400).json({
          success: false,
          message: 'Department with this name already exists'
        });
      }
    }

    // Update fields
    if (name) department.name = name;
    if (description !== undefined) department.description = description;
    if (headOfDepartment !== undefined) department.headOfDepartment = headOfDepartment;
    if (isActive !== undefined) department.isActive = isActive;

    await department.save();

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update department error:', error);

    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID'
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
      message: 'Error updating department',
      error: error.message
    });
  }
};

/**
 * @desc    Delete department
 * @route   DELETE /api/departments/:id
 * @access  Public
 */
const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Check if department has employees
    const employeeCount = await Employee.countDocuments({ 
      department: department._id 
    });

    if (employeeCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department. It has ${employeeCount} employee(s). Please reassign or remove employees first.`
      });
    }

    await department.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Delete department error:', error);

    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error deleting department',
      error: error.message
    });
  }
};

/**
 * @desc    Get department statistics
 * @route   GET /api/departments/stats
 * @access  Public
 */
const getDepartmentStats = async (req, res) => {
  try {
    const totalDepartments = await Department.countDocuments();
    const activeDepartments = await Department.countDocuments({ isActive: true });
    const inactiveDepartments = totalDepartments - activeDepartments;

    // Get departments with employee counts
    const departments = await Department.find().select('name');
    const stats = await Promise.all(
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

    res.status(200).json({
      success: true,
      data: {
        totalDepartments,
        activeDepartments,
        inactiveDepartments,
        departmentBreakdown: stats.sort((a, b) => b.employeeCount - a.employeeCount)
      }
    });
  } catch (error) {
    console.error('Get department stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching department statistics',
      error: error.message
    });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentStats
};
