const express = require('express');
const router = express.Router({ mergeParams: true });      // To access :id from parent route in app.js so that we can get listing id for creating reviews
const Listing = require('../models/listing');
const Review = require('../models/reviews');
const wrapAsync = require('../utils/wrapAsync');
const ExpressError = require('../utils/ExpressError');
const { reviewSchema } = require('../schema');
const { validateReview, isLoggedIn, isReviewAuthor } = require('../middleware');

const reviewController = require('../controllers/reviews');

// Reviews routes
router.post('/', isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

// Delete review route
router.delete('/:reviewId', isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;