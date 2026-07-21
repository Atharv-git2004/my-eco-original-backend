const User = require("../models/User");
const jwt = require("jsonwebtoken");

/**
 * 🔒 Function to generate JWT Token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "super_secret_key_123", { 
    expiresIn: "30d" 
  });
};

/**
 * @desc    User Registration
 * @route   POST /api/users/register
 */
exports.registerUser = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    // 1. Check if all details are provided
    if (!userName || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide all required information accurately." 
      });
    }

    // 2. Check if this email already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        success: false, 
        message: "This email is already in use." 
      });
    }

    // 3. Create new user
    const user = await User.create({
      userName,
      email,
      password,
    });

    if (user) {
      return res.status(201).json({
        success: true,
        message: "Registration completed successfully",
        user: {
          id: user._id,
          userName: user.userName,
          email: user.email,
          role: user.role,
          picture: user.picture || ""
        },
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    console.error("❌ Register Error:", error.message);
    return res.status(500).json({ 
      success: false, 
      message: "Server error: " + error.message 
    });
  }
};

/**
 * @desc    User Login
 * @route   POST /api/users/login
 */
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if login details are provided
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please enter email and password" });
    }

    // 2. Find the user
    const user = await User.findOne({ email });

    // 3. Check if password matches
    if (user && (await user.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          id: user._id,
          userName: user.userName,
          email: user.email,
          role: user.role,
          picture: user.picture || "" // ✅ Sending picture in regular login too
        },
        token: generateToken(user._id),
      });
    } else {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email or password" 
      });
    }
  } catch (error) {
    console.error("❌ Login Error:", error.message);
    return res.status(500).json({ 
      success: false, 
      message: "Login error: " + error.message 
    });
  }
};

/**
 * @desc    Google Login/Authentication
 */
exports.googleLoginController = async (req, res) => {
  try {
    const { email, userName, googleId, picture } = req.body;

    let user = await User.findOne({ email });

    if (!user) {
      // Create user if they don't exist
      user = await User.create({
        userName,
        email,
        googleId,
        picture: picture || "", 
        password: "GOOGLE_USER_" + Math.random().toString(36).slice(-8),
        role: "User"
      });
    } else {
      // Update profile picture if it has changed
      if (picture && picture !== user.picture) {
        user.picture = picture;
        await user.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
        picture: user.picture || "", 
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Google Auth Error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};