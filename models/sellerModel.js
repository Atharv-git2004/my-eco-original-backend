const mongoose = require('mongoose');


const sellerSchema = new mongoose.Schema({
   
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: [true, "User ID is required"] 
    },
    
   
    storeName: { 
        type: String, 
        required: [true, "Store name is required"], 
        trim: true,
        unique: true,
        index: true 
    },
    
    
    email: { 
        type: String, 
        required: [true, "Seller email is required"], 
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address']
    },

 
    phone: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true
    },
    

    description: { 
        type: String,
        maxLength: [500, "Description cannot exceed 500 characters"]
    },
    
   
    address: { 
        type: String,
        required: [true, "Business address is required"]
    },

  
    storeLogo: {
        type: String,
        default: "https://via.placeholder.com/150"
    },
    
    
    ecoCertificationId: { 
        type: String, 
        default: "N/A" 
    },
    

    expiryDate: { 
        type: Date,
        default: null
    },
    
   
    ecoCommitment: { 
        type: String,
        default: ""
    },
    
  
    isVerified: { 
        type: String, 
        enum: ['Pending', 'Approved', 'Rejected'], 
        default: 'Pending' 
    }
}, {
    
    timestamps: true 
});


const Seller = mongoose.model('Seller', sellerSchema);

module.exports = Seller;