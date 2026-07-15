const Listing = require('../models/listing');
const ExpressError = require('../utils/ExpressError');
const uploadToCloudinary = require('../utils/cloudinaryUpload');
const cloudinary = require('../config/cloudinary');
const Booking = require("../models/booking");

const index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
};

const newListingForm = (req, res) => {
    // console.log(req.user);
    res.render("listings/new.ejs");
};

const showListing = async (req, res) => {
    const {id} = req.params;
    const listing = await Listing.findById(id).populate({path:'reviews',
        populate: {
            path: 'author'
        },
    }).populate('owner');
    if(!listing){
        req.flash('error', "Cannot find that listing!");
        return res.redirect('/listings');
    } 
    
    const bookedDates = await Booking.find({
        listing: id,
        status: "Confirmed"
    }).select("checkInDate checkOutDate");

    res.render("listings/show.ejs", {
        listing,
        mapKey: process.env.GOOGLE_MAPS_API_KEY,
        bookedDates
    });
};

// const createListing = async (req, res, next) => {
//     // let {title, description, price, location, country} = req.body;
//     if (!req.body || !req.body.listing) {
//         throw new ExpressError("Listing data missing or malformed", 400);
//     }

//     // If no image URL entered, delete the image object so Mongoose uses defaults
//     if (!req.body.listing.image || !req.body.listing.image.url) {
//         delete req.body.listing.image;
//     }

//     const newListing = new Listing(req.body.listing);
//     newListing.owner = req.user._id; // Assign the logged-in user as the owner of the listing
//     await newListing.save();
//     req.flash('success', 'Successfully created a new listing!');
//     res.redirect("/listings");
// };

const createListing = async (req, res) => {
    if (!req.body || !req.body.listing) {
        throw new ExpressError("Listing data missing or malformed", 400);
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    // IMAGE HANDLING 
    if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        newListing.image = {
            url: result.secure_url,
            filename: result.public_id
        };
    }

    await newListing.save();
    req.flash('success', 'Successfully created a new listing!');
    res.redirect('/listings');
};


const editListingForm = async (req, res) => {
    const {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash('error', "Cannot find that listing you want to edit!");
        return res.redirect('/listings');
    }

    let originalImage = listing.image.url;
    originalImage = originalImage.replace('/upload/', '/upload/h_300,w_350/');
    res.render("listings/edit.ejs", {listing, originalImage});
};

// const updateListing = async (req, res) => {
//     const { id } = req.params;
//     const listing = await Listing.findById(id);

//     // Update normal text fields
//     listing.title = req.body.listing.title;
//     listing.description = req.body.listing.description;
//     listing.price = req.body.listing.price;
//     listing.location = req.body.listing.location;
//     listing.country = req.body.listing.country;

//     // Preserve old image if no new one is uploaded
//     if (req.body.listing.image && req.body.listing.image.url) {
//         listing.image = req.body.listing.image;
//     }

//     await listing.save();
//     req.flash('success', 'Successfully updated the listing!');
//     res.redirect(`/listings/${id}`);
// };

const updateListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash('error', 'Listing not found');
        return res.redirect('/listings');
    }


    listing.title = req.body.listing.title;
    listing.description = req.body.listing.description;
    listing.price = req.body.listing.price;
    listing.location = req.body.listing.location;
    listing.country = req.body.listing.country;

    // UPLOAD-ONLY IMAGE UPDATE
    if (req.file) {

        // delete old image
        if (listing.image && listing.image.filename) {
            await cloudinary.uploader.destroy(listing.image.filename);
        }

        // upload new image
        const result = await uploadToCloudinary(req.file.buffer);

        listing.image = {
            url: result.secure_url,
            filename: result.public_id
        };
    }


    await listing.save();
    req.flash('success', 'Successfully updated the listing!');
    res.redirect(`/listings/${id}`);
};


// const deleteListing = async (req, res) => {
//     let {id} = req.params;

//     const listing = await Listing.findById(id);
//     if (!listing) {
//         req.flash('error', 'Listing not found');
//         return res.redirect('/listings');
//     }

//     let deletedListing = await Listing.findByIdAndDelete(id);
//     req.flash('success', 'Successfully deleted the listing, ' + deletedListing.title + '!');
//     res.redirect('/listings');
// };


const deleteListing = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash('error', 'Listing not found');
        return res.redirect('/listings');
    }

    // Delete image from Cloudinary
    if (listing.image && listing.image.filename) {
        try {
            await cloudinary.uploader.destroy(listing.image.filename);
            } catch (e) {
            console.error('Cloudinary delete failed:', e.message);
        }
    }

    await Listing.findByIdAndDelete(id);

    req.flash(
      'success',
      `Successfully deleted the listing, ${listing.title}!`
    );
    res.redirect('/listings');
};



module.exports = {
    index,
    newListingForm,
    showListing,
    createListing,
    editListingForm,
    updateListing,
    deleteListing
};