const express = require('express');
const router = express.Router();
const User = require('../models/user');
const wrapAsync = require('../utils/wrapAsync');
const passport = require('passport');
const { saveRedirectUrl } = require('../middleware');
const userController = require('../controllers/users');


router.route('/signup')
.get(userController.renderForm)
.post(wrapAsync(userController.signUpUser));

// router.get('/signup', userController.renderForm);

// router.post('/signup', wrapAsync(userController.signUpUser));


router.route('/login')
.get(userController.renderLoginForm)
.post(saveRedirectUrl, passport.authenticate('local', {failureRedirect: '/login', failureFlash: true,  }), userController.loginUser);

// router.get('/login', userController.renderLoginForm);

// router.post("/login", saveRedirectUrl, passport.authenticate('local', {failureRedirect: '/login', failureFlash: true,  }), userController.loginUser);

// logout route
router.get('/logout', userController.logoutUser);

module.exports = router;


