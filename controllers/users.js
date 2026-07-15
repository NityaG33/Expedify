const User = require('../models/user');

const renderForm = (req, res) => {
    res.render('users/signup.ejs');
};

const signUpUser = async (req, res) => {
    try{
        let { username, email, password } = req.body;
        const newUser = new User({ username, email, password });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {           // Automatically log in the user after signup
            if(err){
                return next(err);
            }
            req.flash('success', 'Welcome to Expedify!');
            res.redirect('/listings');
        })
    } catch (e) {
        req.flash('error', e.message);
        res.redirect('/signup');
    }
    
};

const renderLoginForm = (req, res) => {
    res.render('users/login.ejs');
};

const loginUser = async(req, res) => {
    req.flash('success', 'Welcome back to Expedify!');
    res.redirect(res.locals.redirectUrl || '/listings');
};

const logoutUser = (req, res, next) => {
    req.logout((err) => {
        if(err){ 
            return next(err); 
        }
        req.flash('success', 'You have been logged out!');
        res.redirect('/listings');
    });
};

module.exports = {
    renderForm,
    signUpUser,
    renderLoginForm,
    loginUser,
    logoutUser
};