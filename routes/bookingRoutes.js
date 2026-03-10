const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Routes for bookings
router.route('/')
    .get(bookingController.getAllBookings)
    .post(bookingController.createBooking);

// Routes for individual booking by ID
router.route('/:bookingId')
    .put(bookingController.updateBooking)
    .delete(bookingController.deleteBooking);

// Return a car (set returnAt and calculate late fees)
router.patch('/:bookingId/return', bookingController.returnCar);

module.exports = router;
