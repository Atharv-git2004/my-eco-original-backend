const mongoose = require('mongoose');

/**
 * Complaint Schema

 */
const complaintSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true
    },
    userEmail: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String, 
        default: 'Pending',
        enum: ['Pending', 'Resolved', 'In Progress'] 
    },
    date: {
        type: Date, 
        default: Date.now 
    }
});


module.exports = mongoose.model('Complaint', complaintSchema);