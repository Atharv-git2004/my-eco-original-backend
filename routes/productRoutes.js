const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, seller, admin } = require('../middleware/authMiddleware');

// ==========================================
// 1. PUBLIC ROUTES (Accessible to everyone)
// ==========================================

// ✅ Works for both /api/products and /api/products?search=...
router.get('/', productController.getAllProducts); 

// ✅ Works if called as /api/products/all
router.get('/all', productController.getAllProducts);

// ✅ Fix applied: Now works when calling /api/products/695a43658... directly
router.get('/:id', productController.getProductById);

// Keep this if you want to maintain the previous structure:
router.get('/single/:id', productController.getProductById);

// ==========================================
// 2. SELLER ROUTES (Sellers only)
// ==========================================
router.post('/add', protect, seller, productController.addProduct);
router.get('/seller/my-products', protect, seller, productController.getSellerProducts);
router.put('/update/:id', protect, seller, productController.updateProduct);
router.delete('/delete/:id', protect, seller, productController.deleteProduct);

// ==========================================
// 3. ADMIN ROUTES (Admins only)
// ==========================================
router.get('/admin/pending', protect, admin, productController.getPendingProducts);
router.patch('/approve/:id', protect, admin, productController.approveProduct);

module.exports = router;