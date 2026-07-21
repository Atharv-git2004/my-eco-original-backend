const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// ==========================================
// SECURITY NOTICE: 'protect' (Login check) and 
// 'admin' (Role check) middlewares are applied to all routes.
// ==========================================

/**
 * @route   GET /api/admin/status
 * @desc    To check if the Admin panel is online
 */
router.get('/status', protect, admin, (req, res) => res.json({ message: "Admin System Online" }));

/**
 * @route   GET /api/admin/stats
 * @desc    Dashboard statistics (Total Users, Orders, Revenue etc.)
 */
router.get('/stats', protect, admin, adminController.getAdminStats);

/**
 * @route   GET /api/admin/users
 * @desc    Get the list of all users
 */
router.get('/users', protect, admin, adminController.getAllUsers);

/**
 * @route   PATCH /api/admin/users/block/:id
 * @desc    To block or unblock a user (Toggle action)
 */
router.patch('/users/block/:id', protect, admin, adminController.blockUser);

/**
 * @route   GET /api/admin/orders
 * @desc    View all orders in the system
 */
router.get('/orders', protect, admin, adminController.getAllOrders);

/**
 * @route   GET /api/admin/sellers/pending
 * @desc    List of sellers waiting for verification
 */
router.get('/sellers/pending', protect, admin, adminController.getPendingSellers);

/**
 * @route   POST /api/admin/sellers/verify
 * @desc    Approve or Reject a seller
 */
router.post('/sellers/verify', protect, admin, adminController.verifySeller);

/**
 * @route   GET /api/admin/products/pending
 * @desc    List of products waiting for approval
 */
router.get('/products/pending', protect, admin, adminController.getPendingProducts);

/**
 * @route   POST /api/admin/products/verify
 * @desc    Approve or Reject a product
 */
router.post('/products/verify', protect, admin, adminController.verifyProduct);

module.exports = router;