/**
 * Department Routes
 * Defines all department-related endpoints
 */

const express = require('express');
const router = express.Router();
const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentStats
} = require('../controllers/departmentController');

// Statistics route (must be before /:id to avoid conflict)
router.get('/stats', getDepartmentStats);

// CRUD routes
router.route('/')
  .get(getAllDepartments)
  .post(createDepartment);

router.route('/:id')
  .get(getDepartmentById)
  .put(updateDepartment)
  .delete(deleteDepartment);

module.exports = router;
