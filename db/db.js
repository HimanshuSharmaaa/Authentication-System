const mongoose = require('mongoose');
const config = require('../config/config');

const connectToDB = async (req, res) => {
    try {
        await mongoose.connect(config.mongodb_string);
        console.log('successfully connected with DB.');
    } catch (error) {
        console.log('Failed to connect with DB.', error);
    }
};

module.exports = connectToDB;