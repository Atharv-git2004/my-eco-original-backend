const Order = require('../models/Order');
const Product = require('../models/Product');

/**
 * GET SELLER FINANCE SUMMARY

 */
exports.getSellerFinance = async (req, res) => {
    try {
        const sellerId = req.user._id;

    
        const orders = await Order.find({
            "items.sellerId": sellerId,
            status: "Delivered"
        });

       
        let totalEarnings = 0;
        orders.forEach(order => {
            order.items.forEach(item => {
                if (item.sellerId.toString() === sellerId.toString()) {
                    totalEarnings += item.price * item.quantity;
                }
            });
        });

       
        const platformFee = totalEarnings * 0.10;
        const netBalance = totalEarnings - platformFee;

        
        const payoutHistory = [
            { id: 'PO123', date: '2023-12-01', amount: 5000, status: 'Completed' },
            { id: '  PO124', date: '2023-12-15', amount: 3500, status: 'Processing' }
        ];

        res.status(200).json({
            totalSales: totalEarnings,
            platformFee: platformFee,
            currentBalance: netBalance,
            payoutHistory: payoutHistory
        });

    } catch (error) {
        console.error("Finance Error:", error);
        res.status(500).json({ message: "Error fetching finance data", error: error.message });
    }
};