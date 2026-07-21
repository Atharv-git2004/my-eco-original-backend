const wishlists = require('../models/wishlistModel');

// 1. To fetch wishlist items (GET)
exports.getWishlist = async (req, res) => {
    try {
        // Uses userId obtained via authMiddleware (protect)
        const userId = req.user._id; 
        
        const userWishlist = await wishlists.findOne({ userId }).populate('products');

        if (!userWishlist) {
            return res.status(200).json({ products: [] });
        }

        res.status(200).json(userWishlist);
    } catch (err) {
        console.error("Get Wishlist Error:", err);
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
};

// 2. To add/remove items from wishlist (POST/Toggle)
exports.toggleWishlist = async (req, res) => {
    try {
        const userId = req.user._id;
        const { productId } = req.body;

        let wishlist = await wishlists.findOne({ userId });

        if (!wishlist) {
            // Creates a new wishlist if one doesn't exist
            wishlist = new wishlists({ userId, products: [productId] });
        } else {
            // Checks if the product already exists in the wishlist
            const index = wishlist.products.indexOf(productId);
            if (index === -1) {
                wishlist.products.push(productId); // Adds if not present
            } else {
                wishlist.products.splice(index, 1); // Removes if already present
            }
        }

        await wishlist.save();
        res.status(200).json(wishlist);
    } catch (err) {
        console.error("Toggle Wishlist Error:", err);
        res.status(500).json({ message: "Internal Server Error", error: err.message });
    }
};