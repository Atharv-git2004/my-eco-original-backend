const express = require('express');
const router = express.Router();

// Import Controllers
const { 
    getSellerDashboardApi, 
    getSellerOrdersApi,
    getSellerFinanceApi,
    getSellerProfileApi,
    updateSellerProfileApi,
    updateOrderStatusApi // ✅ Newly added controller
} = require('../controllers/sellerController');

// Importing functions from Product Controller
const { 
    addProduct, 
    getSellerProducts, 
    updateProduct, 
    deleteProduct 
} = require('../controllers/productController');

// Auth Middleware
const { protect } = require('../middleware/authMiddleware');

/**
 * ROUTES CONFIGURATION
 * Base Path: /api/seller
 */

// --- Dashboard & Analytics ---
router.get('/dashboard', protect, getSellerDashboardApi);
router.get('/finance', protect, getSellerFinanceApi);

// --- Profile Management ---
// To fetch and update seller-specific profile details
router.get('/profile', protect, getSellerProfileApi);
router.post('/profile', protect, updateSellerProfileApi);

// --- Product Management (Seller Specific) ---
router.post('/add-product', protect, addProduct); 
router.get('/my-products', protect, getSellerProducts);
router.put('/product/:id', protect, updateProduct);
router.delete('/product/:id', protect, deleteProduct);

// --- Order Management ---
router.get('/orders', protect, getSellerOrdersApi);

/**
 * ✅ 📦 ORDER STATUS UPDATE ROUTE
 * This route enables the 'Set Status' functionality to work.
 * URL: /api/seller/orders/:orderId/status
 */
router.put('/orders/:orderId/status', protect, updateOrderStatusApi);

module.exports = router;