const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');

/**
 * Routes for handling complaints
 * Base URL: /api/complaints
 */

// 1. To submit a new complaint (User Side)
// URL: POST http://localhost:5000/api/complaints/add
router.post('/add', complaintController.createComplaint);

// 2. To fetch all complaints for the admin (Admin Side)
// URL: GET http://localhost:5000/api/complaints/all
router.get('/all', complaintController.getComplaints);

// 3. To delete a specific complaint (Admin Side)
// URL: DELETE http://localhost:5000/api/complaints/delete/:id
router.delete('/delete/:id', complaintController.deleteComplaint);

module.exports = router;