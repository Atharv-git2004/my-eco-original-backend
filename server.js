const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

// =======================
// 1️⃣ ENV VARIABLES
// =======================
dotenv.config();

// =======================
// 2️⃣ DATABASE
// =======================
connectDB().catch((err) => {
  console.error("❌ MongoDB connection failed:", err.message);
  process.exit(1);
});

const app = express();

// =======================
// 3️⃣ MIDDLEWARES
// =======================
app.use(
  cors({
    origin: [
      "http://localhost:5173", // Local development
      "https://my-eco-original.vercel.app", // Vercel live site
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =======================
// 4️⃣ UPLOADS DIRECTORY
// =======================
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use("/uploads", express.static(uploadDir));

// =======================
// 5️⃣ ROUTES IMPORT
// =======================
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const cartRoutes = require("./routes/cartRoutes");

// =======================
// 6️⃣ API ENDPOINTS
// =======================
app.use("/api/users", authRoutes);
app.use("/api/profile", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/cart", cartRoutes);

// =======================
// 7️⃣ BASE ROUTE
// =======================
app.get("/", (req, res) => {
  res.send("🚀 Eco-Marketplace API is running...");
});

// =======================
// 8️⃣ 404 HANDLER (Invalid Routes)
// =======================
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// =======================
// 9️⃣ GLOBAL ERROR HANDLER
// =======================
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  console.error(`❌ Backend Error: ${err.message} at ${req.originalUrl}`);

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// =======================
// 🔟 SERVER START
// =======================
const PORT = process.env.PORT || 5000;

// ✅ FIXED: Added '0.0.0.0' for proper Render deployment routing
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
