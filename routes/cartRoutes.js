const express = require("express");
const { getCart, addToCart, updateCartQty, removeFromCart } = require("../controllers/cartController");

// ✅ നിങ്ങളുടെ യഥാർത്ഥ Middleware കൃത്യമായി ഇമ്പോർട്ട് ചെയ്തു
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// ✅ എല്ലാ കാർട്ട് റൂട്ടുകളിലും 'protect' ചേർത്തു
router.get("/", protect, getCart);
router.post("/add", protect, addToCart);
router.patch("/:id", protect, updateCartQty);
router.delete("/:productId", protect, removeFromCart);

module.exports = router;
