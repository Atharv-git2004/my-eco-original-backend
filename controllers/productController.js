const Product = require('../models/Product');

/**
 * 1. ADD NEW PRODUCT (For Sellers to add products)
 */
exports.addProduct = async (req, res) => {
    try {
        const { name, price, category, description, image, stock, ecoClaim } = req.body;
        
        // Validation
        if (!name || !price || !category || !image || !description) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        const newProduct = new Product({
            name, 
            price: Number(price), 
            category, 
            description, 
            image,
            stock: Number(stock) || 0,
            ecoClaim: ecoClaim || "",
            sellerId: req.user._id, // ID coming from Auth Middleware
            isApproved: false // Requires approval initially (Pending)
        });

        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        console.error("Add Product Error:", error.message);
        res.status(500).json({ message: "Failed to add product", error: error.message });
    }
};

/**
 * 2. GET SELLER SPECIFIC PRODUCTS (For Sellers to view their own products)
 */
exports.getSellerProducts = async (req, res) => {
    try {
        const sellerProducts = await Product.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(sellerProducts);
    } catch (error) {
        res.status(500).json({ message: "Error fetching data", error: error.message });
    }
};

/**
 * 3. GET ALL PRODUCTS (Customer Side - With Search facility)
 * Only approved products will be shown
 */
exports.getAllProducts = async (req, res) => {
    try {
        const { search } = req.query;
        let query = { isApproved: true };

        // Search facility - essential to prevent 404 errors during search
        if (search && search.trim() !== "") {
            query.name = { $regex: search, $options: 'i' };
        }

        const products = await Product.find(query).sort({ createdAt: -1 });
        res.status(200).json(products);
    } catch (error) {
        console.error("Search Error:", error.message);
        res.status(500).json({ message: "Failed to fetch products", error: error.message });
    }
};

/**
 * 4. GET SINGLE PRODUCT BY ID
 */
exports.getProductById = async (req, res) => {
    try {
        // .populate() is correctly implemented to avoid StrictPopulateError
        const product = await Product.findById(req.params.id).populate('sellerId', 'userName email');
        
        if (product) {
            res.status(200).json(product);
        } else {
            res.status(404).json({ message: "Product not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Invalid ID or server error" });
    }
};

/**
 * 5. UPDATE PRODUCT (For Sellers to edit)
 */
exports.updateProduct = async (req, res) => {
    try {
        const { name, price, stock, description, image, category, ecoClaim } = req.body;
        
        const product = await Product.findById(req.params.id);
        
        if (!product) return res.status(404).json({ message: "Product not found" });

        // Security Check: Can only edit their own products
        if (product.sellerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "You can only modify your own products" });
        }

        const updateData = {
            name, price, stock, description, image, category, ecoClaim,
            isApproved: false // Requires admin approval again if edited
        };

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 6. DELETE PRODUCT
 */
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) return res.status(404).json({ message: "Product not found" });

        if (product.sellerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "You do not have permission for this" });
        }

        await Product.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * 7. ADMIN: APPROVE/REJECT PRODUCT
 */
exports.approveProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; 

        const product = await Product.findByIdAndUpdate(
            id, 
            { isApproved: status }, 
            { new: true }
        );

        if (!product) return res.status(404).json({ message: "Product not found" });

        res.status(200).json({ 
            message: status ? "Product approved" : "Product rejected", 
            product 
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update status", error: error.message });
    }
};

/**
 * 8. ADMIN: GET ALL PENDING PRODUCTS
 */
exports.getPendingProducts = async (req, res) => {
    try {
        const pendingProducts = await Product.find({ isApproved: false }).populate('sellerId', 'userName email');
        res.status(200).json(pendingProducts);
    } catch (error) {
        res.status(500).json({ message: "Could not fetch pending products" });
    }
};