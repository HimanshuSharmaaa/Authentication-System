if(!process.env.PORT) console.log('Error while fetching port from env file.');
if(!process.env.MONGODB_STRING) console.log('Error while fetching mongodb_string from env file.');
if(!process.env.JWT_ACCESS_TOKEN_SECRET) console.log('Error while fetching JWT_ACCESS_TOKEN_SECRET from env file.');
if(!process.env.JWT_REFRESH_TOKEN_SECRET) console.log('Error while fetching JWT_REFRESH_TOKEN_SECRET from env file.');
if(!process.env.GOOGLE_CLIENT_ID) console.log('Error while fetching GOOGLE_CLIENT_ID from env file.');
if(!process.env.GOOGLE_CLIENT_SECRET) console.log('Error while fetching GOOGLE_CLIENT_SECRET from env file.');
if(!process.env.GOOGLE_REFRESH_TOKEN) console.log('Error while fetching GOOGLE_REFRESH_TOKEN from env file.');
if(!process.env.GOOGLE_USER) console.log('Error while fetching GOOGLE_USER from env file.');

const config = {
    port: process.env.PORT,
    mongodb_string: process.env.MONGODB_STRING,
    jwt_access_token_secret: process.env.JWT_ACCESS_TOKEN_SECRET,
    jwt_refresh_token_secret : process.env.JWT_REFRESH_TOKEN_SECRET,
    google_client_id: process.env.GOOGLE_CLIENT_ID,
    google_client_secret: process.env.GOOGLE_CLIENT_SECRET,
    google_refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    google_user: process.env.GOOGLE_USER
};

module.exports = config;