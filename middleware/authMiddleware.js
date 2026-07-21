const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * 🔐 PROTECT MIDDLEWARE
 * Verifies if the user is logged in
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Extract token from Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, please login",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user from database (excluding password)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User associated with this token not found",
      });
    }

    // Check if account is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

    // Attach user data to request object
    req.user = user;
    next();
  } catch (error) {
    console.error("❌ Auth Middleware Error:", error.message);

    let message = "Not authorized, invalid token";
    if (error.name === "TokenExpiredError") {
      message = "Session expired, please login again";
    }

    return res.status(401).json({
      success: false,
      message,
    });
  }
};

/**
 * 🛒 SELLER / ADMIN AUTHORIZATION
 * Grants access only to Sellers and Admins
 */
const seller = (req, res, next) => {
  // Ensure this is called after the protect middleware
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Unauthorized access" });
  }

  const role = req.user.role ? req.user.role.toLowerCase() : "";

  if (role === "seller" || role === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Seller access required",
  });
};

/**
 * 👑 ADMIN ONLY AUTHORIZATION
 * Grants access only to Admins
 */
const admin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Unauthorized access" });
  }

  const role = req.user.role ? req.user.role.toLowerCase() : "";

  if (role === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Admin access required",
  });
};

module.exports = { protect, seller, admin };