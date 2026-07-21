const express = require('express');
const router = express.Router();

// 1. Controller Functions Import
// Providing the exact function names as defined in the controller
const { 
    placeOrder, 
    getMyOrders, 
    deleteOrder, 
    getSellerDashboard, 
    getSellerOrders, 
    updateOrderStatus, // ✅ Changed from updateOrderStatusApi to updateOrderStatus
    getOrderById,
    getSellerFinance 
} = require('../controllers/orderController');

// 2. Auth Middleware Import
const { protect, seller } = require('../middleware/authMiddleware');

// ============================================================
// 🛒 CUSTOMER ROUTES
// ============================================================

router.post('/', protect, placeOrder);
router.get('/myorders', protect, getMyOrders);

// ============================================================
// 📊 SELLER ROUTES
// ============================================================

// Dashboard stats
router.get('/dashboard', protect, seller, getSellerDashboard);

// All orders for seller
router.get('/sellerorders', protect, seller, getSellerOrders);

// Finance details
router.get('/finance', protect, seller, getSellerFinance); 

// ✅ Update Order Status
router.put('/:orderId/status', protect, seller, updateOrderStatus);

// ============================================================
// 🔍 GENERAL & CANCEL ROUTES
// ============================================================

// Cancel or Delete order
router.delete('/:orderId', protect, deleteOrder);

// Get order by ID (This should always be at the end)
router.get('/:id', protect, getOrderById);

module.exports = router;