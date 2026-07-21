/**
 * complaintController.js

 */
const Complaint = require('../models/Complaint'); 


// URL: /api/complaints/add
exports.createComplaint = async (req, res) => {
    try {
        const { userName, userEmail, subject, message } = req.body;

      
        if (!userName || !userEmail || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields (Name, Email, Subject, Message) are required."
            });
        }

        const newComplaint = new Complaint({
            userName,
            userEmail,
            subject,
            message,
            date: new Date()
        });

     
        await newComplaint.save();

        res.status(201).json({
            success: true,
            message: "Your complaint has been registered successfully."
        });
    } catch (error) {
        console.error("Complaint Creation Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Failed to submit complaint."
        });
    }
};

// URL: /api/complaints/all
exports.getComplaints = async (req, res) => {
    try {
     
        const complaints = await Complaint.find().sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });
    } catch (error) {
        console.error("Fetch Complaints Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Failed to fetch complaints."
        });
    }
};


// URL: /api/complaints/delete/:id
exports.deleteComplaint = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedComplaint = await Complaint.findByIdAndDelete(id);

        if (!deletedComplaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Complaint deleted successfully."
        });
    } catch (error) {
        console.error("Delete Complaint Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Error: Failed to delete complaint."
        });
    }
};