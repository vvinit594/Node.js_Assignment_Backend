/**
 * Database Seed Script
 * Populates the database with sample departments and employees
 * Run: npm run seed
 */

const mongoose = require('mongoose');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
require('dotenv').config();

// Sample Departments Data
const departments = [
  {
    name: 'Information Technology',
    description: 'Manages all software development, infrastructure, and IT support services',
    headOfDepartment: 'Vinit Vishwakarma',
    isActive: true
  },
  {
    name: 'Human Resources',
    description: 'Employee recruitment, training, payroll, and workplace culture management',
    headOfDepartment: 'Khushi Patel',
    isActive: true
  },
  {
    name: 'Sales',
    description: 'Business development, client relations, and revenue generation',
    headOfDepartment: 'Aryan Singh',
    isActive: true
  },
  {
    name: 'Finance',
    description: 'Financial planning, accounting, budgeting, and financial reporting',
    headOfDepartment: 'Priya Sharma',
    isActive: true
  },
  {
    name: 'Marketing',
    description: 'Brand management, digital marketing, and customer engagement strategies',
    headOfDepartment: 'Rahul Kumar',
    isActive: true
  },
  {
    name: 'Operations',
    description: 'Day-to-day operations, logistics, and process optimization',
    headOfDepartment: 'Neha Gupta',
    isActive: true
  }
];

// Sample Employees Data
const employees = [
  // IT Department
  {
    firstName: 'Vinit',
    lastName: 'Vishwakarma',
    email: 'vinit.v@company.com',
    phone: '9876543210',
    jobTitle: 'IT Manager',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    address: '123 Tech Park, Phase 1',
    zipCode: '400001',
    salary: 1200000,
    joinDate: new Date('2022-01-15'),
    isActive: true,
    departmentIndex: 0,
    supervisorIndex: null
  },
  {
    firstName: 'Amit',
    lastName: 'Verma',
    email: 'amit.verma@company.com',
    phone: '9876543220',
    jobTitle: 'Senior Software Developer',
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    address: '45 IT Hub, Hinjewadi',
    zipCode: '411057',
    salary: 900000,
    joinDate: new Date('2022-06-10'),
    isActive: true,
    departmentIndex: 0,
    supervisorIndex: 0
  },
  {
    firstName: 'Sanjay',
    lastName: 'Kulkarni',
    email: 'sanjay.k@company.com',
    phone: '9876543221',
    jobTitle: 'DevOps Engineer',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    address: '78 Cloud Street',
    zipCode: '560001',
    salary: 850000,
    joinDate: new Date('2023-02-01'),
    isActive: true,
    departmentIndex: 0,
    supervisorIndex: 0
  },

  // HR Department
  {
    firstName: 'Khushi',
    lastName: 'Patel',
    email: 'khushi.patel@company.com',
    phone: '9876543211',
    jobTitle: 'HR Manager',
    country: 'India',
    state: 'Gujarat',
    city: 'Ahmedabad',
    address: '456 HR Avenue, Satellite',
    zipCode: '380015',
    salary: 1000000,
    joinDate: new Date('2022-03-20'),
    isActive: true,
    departmentIndex: 1,
    supervisorIndex: null
  },
  {
    firstName: 'Sneha',
    lastName: 'Reddy',
    email: 'sneha.reddy@company.com',
    phone: '9876543222',
    jobTitle: 'HR Executive',
    country: 'India',
    state: 'Telangana',
    city: 'Hyderabad',
    address: '202 HR Complex, Madhapur',
    zipCode: '500081',
    salary: 600000,
    joinDate: new Date('2023-03-05'),
    isActive: true,
    departmentIndex: 1,
    supervisorIndex: 3
  },
  {
    firstName: 'Pooja',
    lastName: 'Nair',
    email: 'pooja.nair@company.com',
    phone: '9876543223',
    jobTitle: 'Recruitment Specialist',
    country: 'India',
    state: 'Kerala',
    city: 'Kochi',
    address: '99 Talent Street',
    zipCode: '682001',
    salary: 650000,
    joinDate: new Date('2023-01-10'),
    isActive: true,
    departmentIndex: 1,
    supervisorIndex: 3
  },

  // Sales Department
  {
    firstName: 'Aryan',
    lastName: 'Singh',
    email: 'aryan.singh@company.com',
    phone: '9876543212',
    jobTitle: 'Sales Manager',
    country: 'India',
    state: 'Delhi',
    city: 'New Delhi',
    address: '789 Business Park, Connaught Place',
    zipCode: '110001',
    salary: 1100000,
    joinDate: new Date('2021-11-10'),
    isActive: true,
    departmentIndex: 2,
    supervisorIndex: null
  },
  {
    firstName: 'Rohan',
    lastName: 'Joshi',
    email: 'rohan.joshi@company.com',
    phone: '9876543224',
    jobTitle: 'Sales Executive',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    address: '303 Sales Tower, BKC',
    zipCode: '400051',
    salary: 700000,
    joinDate: new Date('2023-02-20'),
    isActive: true,
    departmentIndex: 2,
    supervisorIndex: 6
  },
  {
    firstName: 'Vikram',
    lastName: 'Malhotra',
    email: 'vikram.m@company.com',
    phone: '9876543225',
    jobTitle: 'Business Development Executive',
    country: 'India',
    state: 'Chandigarh',
    city: 'Chandigarh',
    address: '55 Commerce Hub',
    zipCode: '160001',
    salary: 750000,
    joinDate: new Date('2022-12-15'),
    isActive: true,
    departmentIndex: 2,
    supervisorIndex: 6
  },

  // Finance Department
  {
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@company.com',
    phone: '9876543213',
    jobTitle: 'Finance Manager',
    country: 'India',
    state: 'Karnataka',
    city: 'Bangalore',
    address: '321 Finance Tower, MG Road',
    zipCode: '560001',
    salary: 1150000,
    joinDate: new Date('2022-02-01'),
    isActive: true,
    departmentIndex: 3,
    supervisorIndex: null
  },
  {
    firstName: 'Aditya',
    lastName: 'Desai',
    email: 'aditya.desai@company.com',
    phone: '9876543226',
    jobTitle: 'Senior Accountant',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    address: '88 Financial District',
    zipCode: '400013',
    salary: 800000,
    joinDate: new Date('2022-09-01'),
    isActive: true,
    departmentIndex: 3,
    supervisorIndex: 9
  },
  {
    firstName: 'Kavya',
    lastName: 'Iyer',
    email: 'kavya.iyer@company.com',
    phone: '9876543227',
    jobTitle: 'Financial Analyst',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    address: '12 Analysis Center',
    zipCode: '600001',
    salary: 750000,
    joinDate: new Date('2023-04-10'),
    isActive: true,
    departmentIndex: 3,
    supervisorIndex: 9
  },

  // Marketing Department
  {
    firstName: 'Rahul',
    lastName: 'Kumar',
    email: 'rahul.kumar@company.com',
    phone: '9876543214',
    jobTitle: 'Marketing Manager',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    address: '555 Market Street, T Nagar',
    zipCode: '600017',
    salary: 1050000,
    joinDate: new Date('2022-04-15'),
    isActive: true,
    departmentIndex: 4,
    supervisorIndex: null
  },
  {
    firstName: 'Ananya',
    lastName: 'Mehta',
    email: 'ananya.mehta@company.com',
    phone: '9876543228',
    jobTitle: 'Digital Marketing Specialist',
    country: 'India',
    state: 'Maharashtra',
    city: 'Pune',
    address: '67 Digital Plaza',
    zipCode: '411001',
    salary: 720000,
    joinDate: new Date('2023-01-20'),
    isActive: true,
    departmentIndex: 4,
    supervisorIndex: 12
  },
  {
    firstName: 'Karan',
    lastName: 'Kapoor',
    email: 'karan.kapoor@company.com',
    phone: '9876543229',
    jobTitle: 'Content Marketing Lead',
    country: 'India',
    state: 'Rajasthan',
    city: 'Jaipur',
    address: '44 Content Street',
    zipCode: '302001',
    salary: 680000,
    joinDate: new Date('2023-05-01'),
    isActive: true,
    departmentIndex: 4,
    supervisorIndex: 12
  },

  // Operations Department
  {
    firstName: 'Neha',
    lastName: 'Gupta',
    email: 'neha.gupta@company.com',
    phone: '9876543215',
    jobTitle: 'Operations Manager',
    country: 'India',
    state: 'Uttar Pradesh',
    city: 'Noida',
    address: '111 Operations Complex',
    zipCode: '201301',
    salary: 1100000,
    joinDate: new Date('2022-05-10'),
    isActive: true,
    departmentIndex: 5,
    supervisorIndex: null
  },
  {
    firstName: 'Deepak',
    lastName: 'Rao',
    email: 'deepak.rao@company.com',
    phone: '9876543230',
    jobTitle: 'Operations Coordinator',
    country: 'India',
    state: 'Haryana',
    city: 'Gurgaon',
    address: '22 Logistics Lane',
    zipCode: '122001',
    salary: 650000,
    joinDate: new Date('2023-03-15'),
    isActive: true,
    departmentIndex: 5,
    supervisorIndex: 15
  },
  {
    firstName: 'Meera',
    lastName: 'Pillai',
    email: 'meera.pillai@company.com',
    phone: '9876543231',
    jobTitle: 'Process Analyst',
    country: 'India',
    state: 'Kerala',
    city: 'Trivandrum',
    address: '33 Process Center',
    zipCode: '695001',
    salary: 620000,
    joinDate: new Date('2023-06-01'),
    isActive: true,
    departmentIndex: 5,
    supervisorIndex: 15
  }
];

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seeding...\n');
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/office_management';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...');
    await Department.deleteMany({});
    await Employee.deleteMany({});
    console.log('✅ Cleared departments and employees');

    // Insert departments
    console.log('\n📊 Creating departments...');
    const createdDepartments = await Department.insertMany(departments);
    console.log(`✅ Created ${createdDepartments.length} departments:`);
    createdDepartments.forEach((dept, index) => {
      console.log(`   ${index + 1}. ${dept.name}`);
    });

    // Prepare employees with department references
    console.log('\n👥 Creating employees...');
    const employeesWithDept = employees.map(emp => {
      const { departmentIndex, supervisorIndex, ...employeeData } = emp;
      return {
        ...employeeData,
        department: createdDepartments[departmentIndex]._id,
        supervisor: null // Will be set in the next step
      };
    });

    // Insert employees
    const createdEmployees = await Employee.insertMany(employeesWithDept);
    console.log(`✅ Created ${createdEmployees.length} employees`);

    // Update supervisor relationships
    console.log('\n🔗 Setting up supervisor relationships...');
    let supervisorCount = 0;
    for (let i = 0; i < employees.length; i++) {
      if (employees[i].supervisorIndex !== null) {
        await Employee.findByIdAndUpdate(createdEmployees[i]._id, {
          supervisor: createdEmployees[employees[i].supervisorIndex]._id
        });
        supervisorCount++;
      }
    }
    console.log(`✅ Set up ${supervisorCount} supervisor relationships`);

    // Display summary
    console.log('\n' + '='.repeat(60));
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📊 Summary:');
    console.log(`   ✓ Departments: ${createdDepartments.length}`);
    console.log(`   ✓ Employees: ${createdEmployees.length}`);
    console.log(`   ✓ Supervisor Relations: ${supervisorCount}`);
    console.log('\n💡 You can now start your application and see the data!');
    console.log('   Run: npm run dev\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the seeding
seedDatabase();
