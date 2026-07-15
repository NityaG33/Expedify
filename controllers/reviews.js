const Listing = require('../models/listing');
const Review = require('../models/reviews');
const ExpressError = require('../utils/ExpressError');

const createReview = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    // Defensive check
    if (!req.body || !req.body.review) {
        throw new ExpressError("Review data missing or malformed", 400);
    }

    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;          // Set the author of the review to the current logged in user
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash('success', "Successfully created a new review");
    res.redirect(`/listings/${id}`);
};


const deleteReview = async (req, res) => {
    const { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });          // Pull reviewId from listings reviews array
    await Review.findByIdAndDelete(reviewId);
    req.flash('success', "Successfully deleted a review")
    res.redirect(`/listings/${id}`);
};


module.exports = {
    createReview,
    deleteReview
};