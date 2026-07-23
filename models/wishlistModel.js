const mongoose = require("mongoose");

const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // ✅ ഒരു യൂസർക്ക് ഒരേയൊരു wishlist എക്സിസ്റ്റ് ചെയ്യുന്നുള്ളൂ എന്ന് ഉറപ്പാക്കുന്നു
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Wishlist", wishlistSchema);
