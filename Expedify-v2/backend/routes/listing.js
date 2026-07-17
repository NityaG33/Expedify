const express = require('express');
const router = express.Router();
const Listing = require('../models/listing');
const wrapAsync = require('../utils/wrapAsync');
const ExpressError = require('../utils/ExpressError');
const { listingSchema } = require('../schema');
const { isLoggedIn, isOwner, validateListing } = require('../middleware');
const listingController = require('../controllers/listings');
const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image')) {
      return cb(new ExpressError('Only image files are allowed!', 400), false);
    }
    cb(null, true);
  }
});

// app.get('/listings', async (req, res) => {
//     let listing = new Listing({
//         title: "My new Villa",
//         description: "By the beach",
//         price: 1200,
//         location: "Patiala, Punjab",
//         country: "India"
//     });
//     await listing.save();
//     res.send(listing);
// });


// For route '/'
// router.route('/')
// .get(wrapAsync(listingController.index))
// .post(isLoggedIn, validateListing, wrapAsync(listingController.createListing));
// .post( upload.single('listing[image]'), (req, res) => {
//     res.send(req.file);
// })

router.route('/')
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingController.createListing)
  );


// Index route for all listings
// router.get('/', wrapAsync(listingController.index));

// New route to show form to create a new listing
router.get('/new', isLoggedIn, listingController.newListingForm);


router.get("/search", async (req, res) => {
    const query = req.query.q;

    const listings = await Listing.find({
        $or: [
            { title: { $regex: query, $options: "i" } },
            { location: { $regex: query, $options: "i" } },
            { country: { $regex: query, $options: "i" } }
        ]
    });

    res.json(listings);
});


// router.route('/:id')
// .get(wrapAsync(listingController.showListing))
// .put(isLoggedIn, isOwner, validateListing, wrapAsync(listingController.updateListing))
// .delete(isLoggedIn, wrapAsync(listingController.deleteListing));

router.route('/:id')
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
    validateListing, 
    wrapAsync(listingController.updateListing)
  )
  .delete(isLoggedIn, wrapAsync(listingController.deleteListing));

// Show route for a single listing
// router.get('/:id',  wrapAsync(listingController.showListing));

// Create route to add new listing
// router.post('/', isLoggedIn, validateListing, wrapAsync(listingController.createListing));


// Edit route to update a listing 
router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync(listingController.editListingForm));


// Update route to modify a listing
// router.put('/:id', isLoggedIn, isOwner, validateListing, wrapAsync(listingController.updateListing));


// Delete route to remove a listing
// router.delete('/:id', isLoggedIn, wrapAsync(listingController.deleteListing));


module.exports = router;