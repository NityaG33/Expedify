const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/bookings");
const { isLoggedIn } = require("../middleware");

// Checkout page
router.get(
    "/listings/:id/checkout",
    isLoggedIn,
    bookingController.showCheckout
);

// My Trips
router.get(
    "/bookings/my",
    isLoggedIn,
    bookingController.myBookings
);

// Cancel booking
router.put(
    "/bookings/:bookingId/cancel",
    isLoggedIn,
    bookingController.cancelBooking
);

module.exports = router;