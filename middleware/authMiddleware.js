const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * 🔐 PROTECT MIDDLEWARE
 */
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, please login",
      });
    }

    // ✅ Same fallback secret key matching userController
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "super_secret_key_123");

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User associated with this token not found",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked",
      });
    }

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
 */
const seller = (req, res, next) => {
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
