// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Razorpay = require('razorpay');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// --- Mongoose Schemas ---

// User Schema - Updated with 'role'
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' } // Role field
});
const User = mongoose.model('User', userSchema);

// Order Schema
const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        fuelType: String,
        quantity: Number,
        price: Number,
    }],
    totalPrice: Number,
    address: { type: String, required: true },
    status: { type: String, default: 'Pending' },
    paymentId: String, // This field accepts "COD" for cash on delivery
    orderDate: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', orderSchema);

// --- Function to Create Predefined Admin Account ---
const createAdminAccount = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
            console.log('Admin credentials not found in .env file. Skipping admin creation.');
            return;
        }

        let admin = await User.findOne({ email: adminEmail });

        if (!admin) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(adminPassword, salt);

            admin = new User({
                name: 'Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin'
            });
            await admin.save();
            console.log('Admin account created successfully.');
        } else {
            if (admin.role !== 'admin') {
                admin.role = 'admin';
                await admin.save();
                console.log('Existing user promoted to admin.');
            } else {
                console.log('Admin account already exists.');
            }
        }
    } catch (error) {
        console.error('Error during admin account setup:', error);
    }
};


// --- Database Connection ---
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log('MongoDB connected');
        // Call the function to create/verify admin after DB connection
        createAdminAccount();
    })
    .catch(err => console.log(err));


// --- Authentication Middleware ---
const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

const adminAuthMiddleware = async (req, res, next) => {
    authMiddleware(req, res, async () => {
        try {
            const user = await User.findById(req.user.id);
            if (user && user.role === 'admin') {
                next();
            } else {
                res.status(403).json({ message: 'Access denied. Not an admin.' });
            }
        } catch (error) {
            res.status(500).send('Server Error');
        }
    });
};


// --- Razorpay Instance ---
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});


// --- API Routes ---

// Auth: Register a new user (defaults to 'user' role)
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });
        
        user = new User({ name, email, password });
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();

        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});

// Auth: Login for customers
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});

// Login for Admins
app.post('/api/auth/admin/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid Credentials' });
        
        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Not an admin.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

        const payload = { user: { id: user.id } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});


// Get all orders (for admin - protected)
app.get('/api/orders', adminAuthMiddleware, async (req, res) => {
    try {
        const orders = await Order.find().sort({ orderDate: -1 }).populate('userId', 'name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
});

// Get orders for the logged-in user
app.get('/api/orders/myorders', authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id }).sort({ orderDate: -1 });
        res.json(orders);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
});


// Create an order (for customers)
app.post('/api/orders', authMiddleware, async (req, res) => {
    try {
        const { items, totalPrice, paymentId, address } = req.body;
        const newOrder = new Order({ userId: req.user.id, items, totalPrice, paymentId, address });
        await newOrder.save();
        res.status(201).json(newOrder);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Error creating order' });
    }
});

// Update order status (for admin - protected)
app.patch('/api/orders/:id', adminAuthMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error updating order status' });
    }
});

// Razorpay order creation (for customers)
app.post('/api/payment/order', authMiddleware, async (req, res) => {
    const { amount } = req.body;
    try {
        const options = { amount: amount * 100, currency: 'INR', receipt: `receipt_order_${new Date().getTime()}` };
        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        res.status(500).send(error);
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
