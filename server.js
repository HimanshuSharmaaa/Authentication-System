require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const app = express();
const config = require('./config/config');
const authRoute = require('./routes/auth.route');
const connectToDB = require('./db/db');
const cookieParser = require('cookie-parser');

connectToDB();
app.use(cookieParser());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
    res.send('hello');
});

app.use('/auth/api', authRoute);

app.listen(config.port, () => {
    console.log(`http://localhost:${config.port}`);
});