const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

/* =========================
   JWT TOKEN GENERATOR
========================= */
const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    console.error("❌ JWT_SECRET missing in .env file");
    return null;
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

/* =========================
   1. LOGIN USER
========================= */
exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Provide email and password" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Google user login attempt
    if (user.googleId && !password) {
      return res.status(200).json({
        success: true,
        user: { id: user._id, userName: user.userName, email: user.email, role: user.role },
        token: generateToken(user._id),
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: { id: user._id, userName: user.userName, email: user.email, role: user.role },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Login Error:", error.message);
    if (typeof next === 'function') next(error);
  }
};

/* =========================
   2. REGISTER USER
========================= */
exports.registerUser = async (req, res, next) => {
  try {
    const { userName, email, password } = req.body;
    console.log('====================================');
    console.log(req.body);
    console.log('====================================');

    if (!userName || !email || !password) {
      return res.status(400).json({ success: false, message: "Please provide all details" });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create({
      userName,
      email: email.toLowerCase(),
      password,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: { id: user._id, userName: user.userName, email: user.email, role: user.role },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Register Error:", error.message);
  
    if (typeof next === 'function') {
        next(error);
    } else {
        res.status(500).json({ success: false, message: error.message });
    }
  }
};

/* =========================
   3. GOOGLE LOGIN
========================= */
exports.googleLoginController = async (req, res, next) => {
  try {
    const { email, userName, googleId, picture } = req.body;
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      user = await User.create({
        userName,
        email: email.toLowerCase(),
        googleId,
        picture,
        password: crypto.randomBytes(20).toString("hex"),
      });
    }

    res.status(200).json({
      success: true,
      message: "Google login successful",
      user: { id: user._id, userName: user.userName, email: user.email, role: user.role },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Google Login Error:", error.message);
    if (typeof next === 'function') next(error);
  }
};