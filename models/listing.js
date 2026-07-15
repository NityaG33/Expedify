const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require('./reviews');

const listingSchema = new Schema({
    title: {
        type: String,
        // required: true
    },

    description: {
        type: String,
        // required: true
    },

    image: {
        filename: {
            type: String,
            default: "default.jpg"
        },
        url: {
            type: String,
            default: "/images/default.webp"
        }
    },

    price: {
        type: Number,
        // required: true
    },

    location: {
        type: String,
        // required: true
    },

    country: {
        type: String,
        // required: true
    },

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Review'
        }
    ],

    bookings: [
        {
            type: Schema.Types.ObjectId,
            ref: "Booking"
        }
    ],

    owner: {
            type: Schema.Types.ObjectId,
            ref: 'User'
    }
});

listingSchema.post('findOneAndDelete', async (listing) => {
    if(listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;