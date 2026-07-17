const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');

main()
  .then(() => console.log('Database initialized'))
  .catch(err => console.log(err))

async function main() {
    await mongoose.connect('mongodb://localhost:27017/Expedify');
}

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({ ...obj, owner: '694cfd0e6f0db4cec0124468'})); // Assigning a default owner to each listing
    await Listing.insertMany(initData.data);
    console.log("Database initialized with data");
}

initDB();