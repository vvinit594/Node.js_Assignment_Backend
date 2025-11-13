/**
 * Employee Routes
 * Defines all employee-related endpoints
 */

const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getPotentialSupervisors,
  getEmployeeStats
} = require('../controllers/employeeController');

// Special routes (must be before /:id to avoid conflict)
router.get('/stats', getEmployeeStats);
router.get('/supervisors/list', getPotentialSupervisors);

// CRUD routes
router.route('/')
  .get(getAllEmployees)
  .post(createEmployee);

router.route('/:id')
  .get(getEmployeeById)
  .put(updateEmployee)
  .delete(deleteEmployee);

module.exports = router;
