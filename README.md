## Authentication & User Management Module

This module manages user registration, authentication, email verification, session handling, and user account operations.

### 1. User Registration (`register`)

- Accepts user details such as name, email, and password.
- Validates the request data using `express-validator`.
- Checks whether the email address is already registered in the database.
- Hashes the user's password using SHA-256 before storing it in MongoDB.
- Generates a unique OTP for email verification.
- Hashes the generated OTP before storing it in the database.
- Sets an expiration time of 5 minutes for the OTP.
- Sends the OTP to the user's registered email address using Nodemailer.
- Creates a new user account with an initially unverified email status.
- Returns the user's basic information and a confirmation message after successful registration.

### 2. User Login (`login`)

- Accepts the user's email address and password.
- Validates the login credentials using `express-validator`.
- Checks whether the user exists in the database.
- Prevents login if the user's email address has not been verified.
- Hashes the entered password using SHA-256 and compares it with the stored password hash.
- Generates a JWT access token with a validity of 15 minutes.
- Generates a JWT refresh token with a validity of 7 days.
- Creates a new session record in MongoDB.
- Stores the hashed refresh token along with the user ID, IP address, and User-Agent information.
- Sends the refresh token through an HTTP-only and secure cookie.
- Returns the access token and basic user information to the client.

### 3. Email Verification (`verifyEmail`)

- Accepts the registered email address and OTP entered by the user.
- Validates the email and OTP using `express-validator`.
- Generates a SHA-256 hash of the submitted OTP.
- Checks whether the OTP matches the stored hash and belongs to a valid, non-expired OTP record.
- Retrieves the associated user using the OTP record's user ID.
- Updates the user's `verified` status to `true`.
- Deletes the associated OTP records after successful verification.
- Returns the updated user information and verification status.

### 4. Resend OTP (`resendOtp`)

- Accepts the user's registered email address.
- Checks whether the user exists in the database.
- Prevents already verified users from requesting another OTP.
- Generates a new OTP using the OTP generator utility.
- Hashes the newly generated OTP using SHA-256.
- Updates the existing OTP record with the new OTP hash and expiration time.
- Sets a new expiration time of 5 minutes.
- Sends the newly generated OTP to the user's email address using Nodemailer.
- Returns a success response after successfully sending the OTP.

### 5. Refresh Access Token (`refreshToken`)

- Retrieves the refresh token from the browser's HTTP-only cookie.
- Verifies the refresh token using the configured JWT refresh secret.
- Generates a SHA-256 hash of the received refresh token.
- Checks whether the corresponding session exists in MongoDB and is not revoked.
- Generates a new access token with a validity of 15 minutes.
- Generates a new refresh token with a validity of 7 days.
- Generates a hash of the new refresh token.
- Replaces the previous refresh token hash in the existing session record.
- Sends the newly generated refresh token through a secure HTTP-only cookie.
- Returns the new access token to the client.

### 6. Get User (`getUser`)

- Retrieves the currently authenticated user's ID from the authentication middleware.
- Searches for the corresponding user record in MongoDB.
- Checks whether the user exists in the database.
- Returns the user's basic information, including name and email.
- Prevents unauthorized users from accessing protected user information.

### 7. Get All Users (`getAllUsers`)

- Retrieves all registered user records from MongoDB.
- Excludes password fields from the query results.
- Checks whether any user records are available.
- Returns the total number of registered users.
- Provides the user details in the response.
- Restricts access to administrators through admin authentication middleware.

### 8. Delete User (`deleteUser`)

- Retrieves the authenticated user's ID from the authentication middleware.
- Finds and deletes the corresponding user account from MongoDB.
- Checks whether the user exists before performing deletion.
- Deletes the OTP records associated with the deleted user's ID.
- Returns a confirmation message after successful account deletion.

### 9. Logout (`logout`)

- Retrieves the refresh token from the HTTP-only cookie.
- Generates a SHA-256 hash of the received refresh token.
- Searches for the corresponding active session in MongoDB.
- Checks whether the session exists and is not revoked.
- Updates the session's `revoke` status to `true`.
- Clears the refresh token cookie from the browser.
- Prevents the revoked refresh token from being used to generate new access tokens.

### 10. Logout All Devices (`logoutAll`)

- Retrieves the refresh token from the browser's cookie.
- Verifies the refresh token using the configured JWT secret.
- Extracts the user ID from the decoded refresh token.
- Finds all active sessions associated with that user.
- Updates all active sessions by setting their `revoke` status to `true`.
- Clears the refresh token cookie from the current browser.
- Prevents refresh token reuse across all revoked sessions.

---

## Middleware Modules

### 1. Token Authentication Middleware (`isToken.middleware.js`)

- Protects routes that require user authentication.
- Extracts the JWT access token from the incoming request.
- Verifies the token using the configured access token secret.
- Decodes the token to retrieve the authenticated user's ID and session ID.
- Attaches the authenticated user's information to the request object.
- Allows the request to proceed if the token is valid.
- Rejects requests containing missing, invalid, or expired access tokens.

**Used in:**
- Get User
- Delete User

### 2. Admin Authentication Middleware (`isAdmin.middleware.js`)

- Protects routes that require administrator privileges.
- Verifies the authentication details of the requesting user.
- Checks the user's role or admin permissions.
- Allows access only to authorized administrators.
- Prevents regular users from accessing restricted administrative operations.

**Used in:**
- Get All Users

---

## Utility Modules

### 1. OTP Generator (`otpGenerater.utils.js`)

- Generates a random OTP for email verification.
- Provides the OTP required during user registration.
- Generates a new OTP when the user requests OTP resending.
- Keeps OTP generation logic separate from the authentication controller.

### 2. OTP HTML Template (`getOtpHtml.utils.js`)

- Generates an HTML email template for OTP verification.
- Accepts the generated OTP as an input.
- Inserts the OTP into the email template.
- Provides a structured and readable email format for verification messages.

### 3. Email Service (`email.service.js`)

- Handles email delivery using Nodemailer.
- Accepts the recipient's email address, subject, HTML content, and plain-text content.
- Sends OTP verification emails to registered users.
- Separates email-sending functionality from the authentication controller.

### 4. Configuration Module (`config.js`)

- Manages application configuration and environment variables.
- Stores JWT access token and refresh token secrets.
- Keeps sensitive configuration values separate from application logic.
- Helps maintain consistent configuration across different modules.

---

## Database Models

### 1. User Model (`userSchema.model.js`)

- Defines the structure of user records stored in MongoDB.
- Stores user information such as name, email, and hashed password.
- Maintains the user's email verification status.
- Provides the database structure required for registration, login, and user management.

### 2. OTP Model (`otpSchema.model.js`)

- Defines the structure of OTP records.
- Stores the associated user ID and email address.
- Stores the hashed OTP instead of the original OTP.
- Maintains the OTP expiration timestamp.
- Helps validate OTPs and manage email verification.

### 3. Session Model (`sessionSchema.model.js`)

- Defines the structure of user session records.
- Stores the associated user ID and hashed refresh token.
- Maintains IP address and User-Agent information.
- Tracks whether a session has been revoked.
- Supports refresh token validation, session rotation, and logout operations.

---

## API Routes (`auth.routes.js`)

Defines all authentication and user management API endpoints and connects them to their respective controller functions.

- **POST `/register`** – Registers a new user and sends an OTP for email verification.
- **POST `/login`** – Authenticates the user and generates access and refresh tokens.
- **POST `/verifyEmail`** – Verifies the user's email address using OTP.
- **POST `/resendOtp`** – Generates and sends a new OTP.
- **POST `/refreshToken`** – Generates new access and refresh tokens using the existing refresh token.
- **GET `/getUser`** – Retrieves the authenticated user's details.
- **GET `/getAllUsers`** – Retrieves all registered users (Admin only).
- **DELETE `/deleteUser`** – Deletes the authenticated user's account.
- **GET `/logout`** – Revokes the current user session.
- **GET `/logoutAll`** – Revokes all active sessions associated with the user.

### Request Validation

- Uses `express-validator` to validate incoming request data.
- Checks required fields before executing controller functions.
- Validates email addresses using the `isEmail()` method.
- Enforces minimum length requirements for names and passwords.
- Validates the OTP field before processing email verification.
- Returns validation errors with appropriate HTTP status codes.

---

## Security Features

- Password hashing using SHA-256 before database storage.
- OTP hashing to avoid storing original OTP values in the database.
- Time-limited OTP verification with a 5-minute expiration.
- JWT-based authentication using access and refresh tokens.
- Short-lived access tokens with a 15-minute expiration.
- Refresh tokens with a 7-day expiration.
- HTTP-only and secure cookies for refresh token storage.
- Refresh token rotation after successful token renewal.
- Session tracking using IP address and User-Agent.
- Session revocation during logout and logout-all operations.
- Protected routes using authentication middleware.
- Role-based authorization for administrator operations.
- Email verification required before user login.
- Request validation using `express-validator`.
