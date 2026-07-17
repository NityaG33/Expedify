// dotenv file is only used in development environment not in production
if(process.env.NODE_ENV !== "production"){
    require("dotenv").config();
}

const express = require('express');
const app = express();
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const localStrategy = require('passport-local');
const User = require('./models/user');

const listingsRoutes = require('./routes/listing');
const reviewsRoutes = require('./routes/review');
const userRoutes = require('./routes/user');
const bookingRoutes = require('./routes/booking');
const paymentRoutes = require('./routes/payments');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

const sessionOptions = {
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week (No. of milliseconds)
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
        httpOnly: true
    }
};

const dbUrl = process.env.ATLASDB_URL;

main()
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log(err));

async function main() {
    await mongoose.connect(dbUrl);
}

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// app.get('/', (req, res) => {
//     res.send('Hello World!');
// });

// Flash middleware for new listing
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.currentUser = req.user;   // to access current user in all ejs templates
    next();
});

// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         username: 'demouser', 
//         email: 'demouser@example.com'
//     });

//     const newUser = await User.register(fakeUser, 'demopassword');
//     res.send(newUser);
// });

app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Backend Connected Successfully",
    });
});

// Listings routes
app.use('/listings', listingsRoutes);


// Review routes
app.use('/listings/:id/reviews', reviewsRoutes);


// User routes
app.use('/', userRoutes);


// Booking routes
app.use('/', bookingRoutes);


// Payment routes
app.use("/payments", paymentRoutes);

// -------------------------------------

// Download EJS mate for layouts
// JOI validation for data validation (Server-side)
// connect-flash for flash messages (npm i connect-flash)

// -------------------------------------

// Errors handling middleware

app.use((req, res, next) => {
    next(new ExpressError('Page Not Found', 404));
});

app.use((err, req, res, next) => {
    let {message, statusCode} = err;
    res.status(statusCode || 500).render('error.ejs', {message, statusCode});
    // res.status(statusCode || 500).send("Something went wrong: " + (message || "Internal Server Error"));
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});






// Authentication with Passport

// npm i passport
// npm i passport-local
// npm i passport-local-mongoose