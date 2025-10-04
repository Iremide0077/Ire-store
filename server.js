const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sample product data (in a real app, this would come from a database)
const products = [{
        id: 1,
        name: "Wireless Headphones",
        price: 89.99,
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
        category: "electronics",
        image: "/images/headphones.jpg",
        stock: 50
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 199.99,
        description: "Feature-rich smartwatch with health monitoring and smartphone connectivity.",
        category: "electronics",
        image: "/images/smartwatch.jpg",
        stock: 30
    },
    {
        id: 3,
        name: "Laptop Backpack",
        price: 49.99,
        description: "Durable laptop backpack with multiple compartments and USB charging port.",
        category: "accessories",
        image: "/images/backpack.jpg",
        stock: 100
    },
    {
        id: 4,
        name: "Bluetooth Speaker",
        price: 59.99,
        description: "Portable Bluetooth speaker with excellent sound quality and waterproof design.",
        category: "electronics",
        image: "/images/speaker.jpg",
        stock: 75
    },
    {
        id: 5,
        name: "Smartphone",
        price: 699.99,
        description: "Latest smartphone with advanced camera system and powerful performance.",
        category: "electronics",
        image: "/images/smartphone.jpg",
        stock: 25
    },
    {
        id: 6,
        name: "Fitness Tracker",
        price: 79.99,
        description: "Track your steps, heart rate, sleep patterns, and more with this sleek device.",
        category: "electronics",
        image: "/images/fitness-tracker.jpg",
        stock: 60
    }
];

// In-memory storage for orders (in a real app, use a database)
let orders = [];
let orderIdCounter = 1;

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
});

// Create a new order
app.post('/api/orders', (req, res) => {
    const { customer, items, total, paymentMethod } = req.body;

    // Validate request
    if (!customer || !items || !total || !paymentMethod) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create order
    const order = {
        id: orderIdCounter++,
        customer,
        items,
        total,
        paymentMethod,
        status: 'processing',
        createdAt: new Date().toISOString()
    };

    orders.push(order);

    // In a real application, you would:
    // 1. Process payment through a payment gateway
    // 2. Update inventory
    // 3. Send confirmation email
    // 4. Store order in database

    res.status(201).json({
        success: true,
        orderId: order.id,
        message: 'Order created successfully'
    });
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
    const orderId = parseInt(req.params.id);
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
});

// Process payment (simulated)
app.post('/api/payments/process', (req, res) => {
    const { amount, paymentMethod, cardDetails } = req.body;

    // Simulate payment processing
    // In a real application, integrate with payment gateway like Stripe, PayPal, etc.

    // For demo purposes, always return success
    setTimeout(() => {
        res.json({
            success: true,
            transactionId: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            amount: amount,
            paymentMethod: paymentMethod,
            message: 'Payment processed successfully'
        });
    }, 1000);
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`IRE Store server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to view the store`);
});