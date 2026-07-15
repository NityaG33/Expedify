const nodemailer = require("nodemailer");
const emailTemplate = require("./emailTemplate");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


const sendBookingConfirmation = async (userEmail, bookingDetails) => {
    const {
        listingTitle,
        checkInDate,
        checkOutDate,
        numberOfNights,
        totalPrice
    } = bookingDetails;

    const formattedCheckIn = new Date(checkInDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const formattedCheckOut = new Date(checkOutDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const formattedPrice = Number(totalPrice).toLocaleString("en-IN");

    await transporter.sendMail({
        from: `"Expedify" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "🎉 Your Booking is Confirmed!",
        html:emailTemplate(
            "Booking Confirmation",
            "#0d6efd",
            "Booking Confirmed 🎉",`

            <p>
                Thank you for booking with
                <strong>Expedify</strong>.
            </p>

            <hr>

            <p>
                <strong>Property</strong><br>
                ${listingTitle}
            </p>

            <p>
                <strong>Check-In</strong><br>
                ${formattedCheckIn}
            </p>

            <p>
                <strong>Check-Out</strong><br>
                ${formattedCheckOut}
            </p>

            <p>
                <strong>Nights</strong><br>
                ${numberOfNights}
            </p>

            <p>
                <strong>Total Paid</strong><br>
                ₹${formattedPrice}
            </p>

`)
});

};

const sendBookingCancellation = async (userEmail, bookingDetails) => {
    const {
        listingTitle,
        checkInDate,
        checkOutDate,
        totalPrice
    } = bookingDetails;

    const formattedCheckIn = new Date(checkInDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const formattedCheckOut = new Date(checkOutDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const formattedPrice = Number(totalPrice).toLocaleString("en-IN");

    await transporter.sendMail({

        from: `"Expedify" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "Your Booking Has Been Cancelled",
        html: emailTemplate(

            "Booking Cancelled",
            "#dc3545",
            "Your Booking Has Been Cancelled",
            `
            <p>
                Your reservation has been
                successfully cancelled.
            </p>
            <hr>

            <p>
                <strong>Property</strong><br>
                ${listingTitle}
            </p>

            <p>
                <strong>Check-In</strong><br>
                ${formattedCheckIn}
            </p>

            <p>
                <strong>Check-Out</strong><br>
                ${formattedCheckOut}
            </p>

            <p>
                <strong>Booking Amount</strong><br>
                ₹${formattedPrice}
            </p>    
        `)
    });

};


module.exports = {
    sendBookingConfirmation,
    sendBookingCancellation
};