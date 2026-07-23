const Wishlist = require("../models/wishlistModel");

// 1. To fetch wishlist items (GET)
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user._id;

    const userWishlist = await Wishlist.findOne({ userId }).populate("products");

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

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = new Wishlist({ userId, products: [productId] });
    } else {
      // ✅ ObjectId-യും String-ഉം കൃത്യമായി compare ചെയ്യാൻ findIndex ഉപയോഗിച്ചു
      const index = wishlist.products.findIndex((id) => id.toString() === productId.toString());

      if (index === -1) {
        wishlist.products.push(productId);
      } else {
        wishlist.products.splice(index, 1);
      }
    }

    await wishlist.save();

    // Populated data തിരിച്ചു നൽകുന്നു
    const updatedWishlist = await Wishlist.findOne({ userId }).populate("products");
    res.status(200).json(updatedWishlist);
  } catch (err) {
    console.error("Toggle Wishlist Error:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};
