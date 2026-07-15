const Listing = require('./models/listing');
const ExpressError = require('./utils/ExpressError');
const { listingSchema, reviewSchema } = require('./schema');
const Review = require('./models/reviews');

module.exports.isLoggedIn = (req, res, next) => {
    console.log(req.user);
    if (!req.isAuthenticated()) {            
        req.session.redirectUrl = req.originalUrl; // store the url they are requesting
        req.flash('error', 'You must be signed in first!');
        return res.redirect('/login');
    }
    next();
}

// req.path - path requested without being logged in and req.originalUrl - full url

module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

// We are making res.locals.redirectUrl available in all templates here using this middleware because req.session will be cleared after redirecting once, so req.session can't be used in templates.


module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing.owner.equals(req.user._id)){
        req.flash('error', 'You are not the owner of this listing! Permission denied.');
        return res.redirect(`/listings/${id}`);
    }
    next();
}

module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(', ');
        throw new ExpressError(errMsg, 400);
    }
    else{
        next();
    }
};


module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(', ');
        throw new ExpressError(errMsg, 400);
    }
    else{
        next();
    }
};


module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if(!review.author.equals(req.user._id)){
        req.flash('error', 'You are not the author of this review! Permission denied.');
        return res.redirect(`/listings/${id}`);
    }
    next();
}