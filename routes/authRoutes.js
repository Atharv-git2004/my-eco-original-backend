const express = require("express");
const router = express.Router();

/**
 * 📁 Import Controllers
 * Ensure these functions exist in authController with the exact names.
 */
const {
  loginUser,
  registerUser,
  googleLoginController,
} = require("../controllers/authController");

/* ==========================================================
   AUTH ROUTES
   ========================================================== */

/**
 * @route   POST /api/users/register
 * @desc    To register a new user
 */
router.post("/register", registerUser);

/**
 * @route   POST /api/users/login
 * @desc    Standard email/password login
 */
router.post("/login", loginUser);

/**
 * @route   POST /api/users/google-login
 * @desc    Login via Google Authentication
 */
router.post("/google-login", googleLoginController);

module.exports = router;