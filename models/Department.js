const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Department name must be at least 2 characters'],
      maxlength: [100, 'Department name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    isActive: {
      type: Boolean,
      default: true
    },
    headOfDepartment: {
      type: String,
      trim: true,
      maxlength: [100, 'Head of department name cannot exceed 100 characters']
    },
    employeeCount: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual populate for employees in this department
departmentSchema.virtual('employees', {
  ref: 'Employee',
  localField: '_id',
  foreignField: 'department'
});

// Index for faster queries
departmentSchema.index({ name: 1 });
departmentSchema.index({ isActive: 1 });

// Pre-save middleware - capitalize first letter of name
departmentSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.name = this.name.charAt(0).toUpperCase() + this.name.slice(1);
  }
  next();
});

// Instance method to get active employees count
departmentSchema.methods.getActiveEmployeesCount = async function() {
  const Employee = mongoose.model('Employee');
  const count = await Employee.countDocuments({ 
    department: this._id, 
    isActive: true 
  });
  return count;
};

// Static method to find active departments
departmentSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ name: 1 });
};

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
