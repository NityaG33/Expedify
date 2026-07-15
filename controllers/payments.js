const Booking = require("../models/booking");
const Listing = require("../models/listing");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const {sendBookingConfirmation} = require("../utils/email");

const razorpay = new Razorpay({

    key_id:
        process.env.RAZORPAY_KEY_ID,

    key_secret:
        process.env.RAZORPAY_KEY_SECRET

});

module.exports.createOrder = async (
    req,
    res
) => {

    try{
        const { amount } = req.body;
        const options = {
            amount: amount * 100,
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(
            options
        );
        res.json(order);
    }

    catch(err){
        console.log(err);
        res.status(500).json({
            success:false,
            message:
            "Unable to create order"
        });
    }
};

module.exports.verifyPayment = async (req, res) => {

    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            listingId,
            checkInDate,
            checkOutDate
        } = req.body;

        const generatedSignatureData = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(generatedSignatureData)
        .digest("hex");

        if (expectedSignature !== razorpay_signature){
            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });
        }

        const listing = await Listing.findById(listingId);
        if(!listing){
            return res.status(404).json({
                success:false,
                message:"Listing not found"
            });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if(!checkInDate || !checkOutDate || isNaN(checkIn) || isNaN(checkOut)){
            return res.status(400).json({
                success:false,
                message:"Invalid booking dates"
            });
        }

        const conflictingBooking = await Booking.findOne({
                    listing: listingId,
                    status: "Confirmed",
        
                    checkInDate: {
                        $lt: checkOut
                    },
        
                    checkOutDate: {
                        $gt: checkIn
                    }
            });
        
        
            if(conflictingBooking){
                return res.status(400).json({
                    success:false,
                    message:"These dates are already booked."
                });
            }
        

        const numberOfNights = Math.ceil( (checkOut-checkIn)/(1000*60*60*24) );

        const totalPrice = numberOfNights*listing.price;
        const booking = new Booking({ 
            listing: listingId,
            user: req.user._id,
            checkInDate,
            checkOutDate,
            numberOfNights,
            totalPrice,
            paymentId:razorpay_payment_id,
            orderId:razorpay_order_id,
            paymentStatus:"Paid"
        });
        await booking.save();

        listing.bookings.push(booking._id);
        await listing.save();

        res.json({
            success:true
        });

        sendBookingConfirmation(req.user.email,
            {
                listingTitle: listing.title,
                checkInDate,
                checkOutDate,
                numberOfNights,
                totalPrice
            }
        ).catch(err => {
        console.error(
            "Booking confirmation email failed:",
            err
        );
        });
    }

    catch (err) {
        console.log(err);
        res.status(500).json({
            success: false
        });
    }

};