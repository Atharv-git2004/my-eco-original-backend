const mongoose = require('mongoose');


const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, "Product name is required"],
        trim: true
    },
    price: { 
        type: Number, 
        required: [true, "Price is required"],
        min: [0, "Price cannot be negative"]
    },
    description: { 
        type: String, 
        required: [true, "Description is required"]
    },
    image: { 
        type: String, 
        required: [true, "Image URL is required"] 
    },
    category: { 
        type: String, 
        required: [true, "Category is required"],
        enum: ["Home Decor", "Personal Care", "Kitchenware", "Fashion", "Electronics", "Other"]
    },
   
    sellerId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: [true, "Seller ID is mandatory"] 
    },
    stock: { 
        type: Number, 
        required: [true, "Stock count is required"],
        min: [0, "Stock cannot be negative"],
        default: 0 
    },
  
    ecoClaim: { 
        type: String, 
        default: "" 
    },
  
    isApproved: { 
        type: Boolean, 
        default: false 
    },
 
    reviews: [reviewSchema],
    numReviews: { type: Number, default: 0 },
    avgRating: { type: Number, default: 0 }
}, { 
    timestamps: true 
});

productSchema.index({ name: 'text', category: 'text' });



module.exports = mongoose.model('Product', productSchema);