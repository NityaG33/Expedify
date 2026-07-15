const Booking = require("../models/booking");
const Listing = require("../models/listing");
const {sendBookingCancellation} = require("../utils/email");


// =========================
// SHOW CHECKOUT PAGE
// =========================

module.exports.showCheckout = async (req, res) => {

    const { id } = req.params;

    const {
        checkInDate,
        checkOutDate
    } = req.query;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if(!checkInDate || !checkOutDate || isNaN(checkIn) || isNaN(checkOut)){
        req.flash(
            "error",
            "Invalid booking dates"
        );
      
        return res.redirect(
            `/listings/${id}`
      );
    }

    const numberOfNights =
        Math.ceil(
            (checkOut - checkIn) /
            (1000 * 60 * 60 * 24)
        );

    if (numberOfNights <= 0) {
        req.flash("error", "Invalid booking dates");
        return res.redirect(`/listings/${id}`);
    }

    const totalPrice =
        numberOfNights * listing.price;

    res.render(
        "bookings/checkout.ejs",
        {
            listing,
            checkInDate,
            checkOutDate,
            numberOfNights,
            totalPrice,
            razorpayKeyId: process.env.RAZORPAY_KEY_ID
        }
    );
};


// =========================
// MY TRIPS PAGE
// =========================

module.exports.myBookings = async (req, res) => {

    const bookings = await Booking.find({
        user: req.user._id
    })
    .populate("listing")
    .sort({ createdAt: -1 });

    const today = new Date();
    today.setHours(
        0,0,0,0
    );

    const upcomingTrips = [];
    const pastTrips = [];
    const cancelledTrips = [];

    bookings.forEach((booking) => {

        if (booking.status === "Cancelled") {
            cancelledTrips.push(booking);
        }
        else if (booking.checkOutDate >= today) {
            upcomingTrips.push(booking);
        }
        else {
            pastTrips.push(booking);
        }

    });

    res.render(
        "bookings/myTrips.ejs",
        {
            upcomingTrips,
            pastTrips,
            cancelledTrips
        }
    );
};


// =========================
// CANCEL BOOKING
// =========================

module.exports.cancelBooking = async (req, res) => {

    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId).populate("listing");

    if (!booking) {
        req.flash(
            "error",
            "Booking not found"
        );
        return res.redirect(
            "/bookings/my"
        );
    }

    // Security Check
    if (
        booking.user.toString() !==
        req.user._id.toString()
    ) {
        req.flash(
            "error",
            "Unauthorized action"
        );

        return res.redirect(
            "/bookings/my"
        );
    }

    // Already cancelled
    if (
        booking.status === "Cancelled"
    ) {
        req.flash(
            "error",
            "Booking already cancelled"
        );

        return res.redirect(
            "/bookings/my"
        );
    }

    booking.status = "Cancelled";

    await booking.save();
    sendBookingCancellation(
        req.user.email,
        {
            listingTitle: booking.listing.title,
            checkInDate: booking.checkInDate,
            checkOutDate: booking.checkOutDate,
            totalPrice: booking.totalPrice
        }
    ).catch(err => {
        console.error(
            "Booking cancellation email failed:",
            err
        );
    });

    req.flash(
        "success",
        "Booking cancelled successfully"
    );

    res.redirect(
        "/bookings/my"
    );
};