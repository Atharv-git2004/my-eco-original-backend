const Order = require('../models/Order'); 
const User = require('../models/User');

/**
 * 📦 1. PLACE ORDER
 */
exports.placeOrder = async (req, res) => {
    try {
        const { orderItems, shippingAddress, totalPrice, paymentMethod } = req.body;

       
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: "User not found" });

        
        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ message: "No products in order" });
        }

        const order = new Order({
            userId: req.user._id, 
            userName: user.userName || user.name,
            orderItems: orderItems.map(item => ({
                ...item,
                price: Number(item.price), 
                qty: Number(item.qty || item.quantity)
            })),
            shippingAddress, 
            totalPrice: Number(totalPrice),
            paymentMethod: paymentMethod || "COD",
            status: 'Pending'
        });

        const createdOrder = await order.save();
        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("Order Placement Error:", error);
        res.status(500).json({ message: error.message });
    }
};

/**
 * 🚚 2. GET SELLER ORDERS
 */
exports.getSellerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ 'orderItems.sellerId': req.user._id })
            .sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch seller orders" });
    }
};

/**
 * 🔄 3. UPDATE ORDER STATUS
 */
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const updateData = { status };
        if (status === 'Delivered') {
            updateData.deliveredAt = Date.now();
            updateData.isPaid = true;
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId, 
            { $set: updateData }, 
            { new: true }
        );

        if (!updatedOrder) return res.status(404).json({ message: "Order not found" });
        res.status(200).json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: "Failed to update order status" });
    }
};

/**
 * 📊 4. SELLER DASHBOARD STATS
 */
exports.getSellerDashboard = async (req, res) => {
    try {
        const orders = await Order.find({ 'orderItems.sellerId': req.user._id });
        
       
        let totalEarnings = 0;
        orders.forEach(order => {
            order.orderItems.forEach(item => {
                if (item.sellerId.toString() === req.user._id.toString()) {
                    totalEarnings += (item.price * item.qty);
                }
            });
        });

        res.status(200).json({ 
            orderCount: orders.length,
            totalEarnings: totalEarnings
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
};

/**
 * 💰 5. GET SELLER FINANCE
 */
exports.getSellerFinance = async (req, res) => {
    try {
        const orders = await Order.find({ 
            'orderItems.sellerId': req.user._id, 
            status: 'Delivered' 
        });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch finance data" });
    }
};

/**
 * 👤 6. GET MY ORDERS (Customer)
 */
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch your orders" });
    }
};

/**
 * 🔍 7. GET ORDER BY ID
 */
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('userId', 'userName email mobile');
        if (!order) return res.status(404).json({ message: "Order not found" });
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: "Invalid Order ID" });
    }
};

/**
 * ❌ 8. CANCEL ORDER
 */
exports.deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });
        
        if (order.status === 'Delivered') {
            return res.status(400).json({ message: "Cannot delete a delivered order" });
        }

        await Order.findByIdAndDelete(req.params.orderId);
        res.status(200).json({ message: "Order deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete order" });
    }
};