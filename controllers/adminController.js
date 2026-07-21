const Seller = require('../models/sellerModel');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');

/**
 * 📊 1. Dashboard Statistics 
 * @route   GET /api/admin/stats
 */
exports.getAdminStats = async (req, res) => {
    try {
        
        const totalUsers = await User.countDocuments({ role: 'User' });
        const totalSellers = await Seller.countDocuments({ isVerified: 'Approved' });
        const pendingSellers = await Seller.countDocuments({ isVerified: 'Pending' });
        const pendingProducts = await Product.countDocuments({ isApproved: false });
        const totalOrders = await Order.countDocuments();

 
        const orders = await Order.find();
        const totalRevenue = orders.reduce((acc, order) => acc + (order.totalPrice || 0), 0);

       
        const salesTrend = [
            { name: 'Total Revenue', value: totalRevenue },
            { name: 'Total Orders', value: totalOrders }
        ];

        res.status(200).json({
            totalUsers,
            totalSellers,
            pendingSellers,
            pendingProducts,
            totalOrders,
            totalRevenue,
            salesTrend
        });
    } catch (error) {
        console.error("Stats Error:", error);
        res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
};

/**
 * 👥 2. Get All Users 
 * @route   GET /api/admin/users
 */
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users" });
    }
};

/**

 * @route   PATCH /api/admin/users/block/:id
 */
exports.blockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

       
        if (user.role === 'Admin') {
            return res.status(403).json({ message: "Cannot block an admin user" });
        }

        // isActive 
        user.isActive = !user.isActive;
        await user.save();

        res.status(200).json({ 
            message: `User ${user.isActive ? 'Unblocked' : 'Blocked'} successfully`,
            isActive: user.isActive 
        });
    } catch (error) {
        console.error("Block User Error:", error);
        res.status(500).json({ message: "Error updating user status" });
    }
};

/**

 * @route   GET /api/admin/sellers/pending
 */
exports.getPendingSellers = async (req, res) => {
    try {
        const pendingSellers = await Seller.find({ isVerified: 'Pending' })
            .populate('userId', 'userName email')
            .sort({ createdAt: -1 });

        res.status(200).json(pendingSellers);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch pending sellers" });
    }
};

/**

 * @route   POST /api/admin/sellers/verify
 */
exports.verifySeller = async (req, res) => {
    try {
        const { sellerId, status } = req.body; 

        const seller = await Seller.findByIdAndUpdate(
            sellerId,
            { isVerified: status },
            { new: true }
        );

        if (!seller) {
            return res.status(404).json({ message: "Seller not found" });
        }

       
        if (status === 'Approved') {
            await User.findByIdAndUpdate(seller.userId, { role: 'Seller' });
        }

        res.status(200).json({ message: `Seller account ${status}`, seller });
    } catch (error) {
        res.status(500).json({ message: "Verification action failed" });
    }
};

/**
 * 📦 6. Get Pending Products 
 * @route   GET /api/admin/products/pending
 */
exports.getPendingProducts = async (req, res) => {
    try {
        const products = await Product.find({ isApproved: false })
            .populate('sellerId', 'storeName')
            .sort({ createdAt: -1 });

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch pending products" });
    }
};

/**

 * @route   POST /api/admin/products/verify
 */
exports.verifyProduct = async (req, res) => {
    try {
        const { productId, status } = req.body; 

        const product = await Product.findByIdAndUpdate(
            productId,
            { isApproved: status },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({ 
            message: status ? "Product approved successfully" : "Product rejected", 
            product 
        });
    } catch (error) {
        res.status(500).json({ message: "Product verification failed" });
    }
};

/**
 
 * @route   GET /api/admin/orders
 */
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'userName email')
            .sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch orders" });
    }
};