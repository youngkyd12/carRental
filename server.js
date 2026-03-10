require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const bookingRoutes = require('./routes/bookingRoutes');
const carRoutes = require('./routes/carRoutes');
const authRoutes = require('./routes/authRoutes');
const { protect, checkUser } = require('./middlewares/authMiddleware');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(checkUser);

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files (if needed)
app.use(express.static(path.join(__dirname, 'public')));

// View routes
const Car = require('./models/carModel');
const Booking = require('./models/bookingModel');

app.get('/login', (req, res) => {
    if (res.locals.user) return res.redirect('/');
    res.render('login');
});

app.get('/register', (req, res) => {
    if (res.locals.user) return res.redirect('/');
    res.render('register');
});

app.get('/', async (req, res) => {
    try {
        const cars = await Car.find();
        const bookings = await Booking.find();
        res.render('index', { cars, bookings });
    } catch (err) {
        res.render('index', { cars: [], bookings: [] });
    }
});

app.get('/cars', protect, async (req, res) => {
    try {
        const cars = await Car.find();
        res.render('cars', { cars });
    } catch (err) {
        res.render('cars', { cars: [] });
    }
});

app.get('/bookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.render('bookings', { bookings });
    } catch (err) {
        res.render('bookings', { bookings: [] });
    }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', protect, bookingRoutes);
app.use('/api/cars', protect, carRoutes);

// MongoDB connection and server start
mongoose.set('strictQuery', true);
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/carRental';

async function startServer() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log('MongoDB connected');
        app.listen(PORT, '127.0.0.1', () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();
