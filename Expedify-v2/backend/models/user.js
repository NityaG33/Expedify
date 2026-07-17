const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const passportLocalMongoose = require('passport-local-mongoose');

// Passport-local-mongoose will automatically add username, password and salt value fields to the schema

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
    },
});

userSchema.plugin(passportLocalMongoose); // adds username and password fields

module.exports = mongoose.model('User', userSchema);