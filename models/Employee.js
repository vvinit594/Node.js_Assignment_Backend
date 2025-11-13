const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [
        /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
        'Please provide a valid phone number'
      ]
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: [2, 'Job title must be at least 2 characters'],
      maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required']
    },
    supervisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null
    },
    // Location information (from external API)
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    },
    zipCode: {
      type: String,
      trim: true,
      match: [/^[0-9]{5,6}$/, 'Please provide a valid zip code']
    },
    joinDate: {
      type: Date,
      required: [true, 'Join date is required'],
      default: Date.now
    },
    salary: {
      type: Number,
      min: [0, 'Salary cannot be negative'],
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    profileImage: {
      type: String,
      default: null
    },
    dateOfBirth: {
      type: Date
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      default: 'Prefer not to say'
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    }
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for full name
employeeSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for subordinates (employees who report to this employee)
employeeSchema.virtual('subordinates', {
  ref: 'Employee',
  localField: '_id',
  foreignField: 'supervisor'
});

// Indexes for faster queries
employeeSchema.index({ email: 1 });
employeeSchema.index({ department: 1 });
employeeSchema.index({ supervisor: 1 });
employeeSchema.index({ firstName: 1, lastName: 1 });
employeeSchema.index({ jobTitle: 1 });
employeeSchema.index({ isActive: 1 });
employeeSchema.index({ country: 1, state: 1, city: 1 });

// Compound index for search
employeeSchema.index({ 
  firstName: 'text', 
  lastName: 'text', 
  email: 'text', 
  jobTitle: 'text' 
});

// Pre-save middleware - capitalize names
employeeSchema.pre('save', function(next) {
  if (this.isModified('firstName')) {
    this.firstName = this.firstName.charAt(0).toUpperCase() + this.firstName.slice(1).toLowerCase();
  }
  if (this.isModified('lastName')) {
    this.lastName = this.lastName.charAt(0).toUpperCase() + this.lastName.slice(1).toLowerCase();
  }
  next();
});

// Pre-save validation - supervisor cannot be self
employeeSchema.pre('save', function(next) {
  if (this.supervisor && this.supervisor.toString() === this._id.toString()) {
    next(new Error('An employee cannot be their own supervisor'));
  }
  next();
});

// Instance method to get all subordinates
employeeSchema.methods.getSubordinates = async function() {
  return await this.model('Employee')
    .find({ supervisor: this._id, isActive: true })
    .select('firstName lastName email jobTitle')
    .sort({ firstName: 1 });
};

// Instance method to check if employee can be a supervisor
employeeSchema.methods.canBeSupervisor = function() {
  // Add your business logic here
  // For example: only managers and above can be supervisors
  const supervisorRoles = ['Manager', 'Senior Manager', 'Director', 'VP', 'CEO'];
  return supervisorRoles.some(role => 
    this.jobTitle.toLowerCase().includes(role.toLowerCase())
  );
};

// Static method to find active employees
employeeSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ firstName: 1, lastName: 1 });
};

// Static method to find by department
employeeSchema.statics.findByDepartment = function(departmentId) {
  return this.find({ department: departmentId, isActive: true })
    .populate('department', 'name')
    .populate('supervisor', 'firstName lastName email')
    .sort({ firstName: 1 });
};

// Static method to get potential supervisors (exclude the employee themselves)
employeeSchema.statics.getPotentialSupervisors = function(employeeId = null) {
  const query = { isActive: true };
  if (employeeId) {
    query._id = { $ne: employeeId };
  }
  return this.find(query)
    .select('firstName lastName email jobTitle department')
    .populate('department', 'name')
    .sort({ firstName: 1 });
};

const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
