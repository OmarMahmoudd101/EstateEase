# EstateEase backend

EstateEase is a rental management web app for small landlords and their tenants. Landlords list their properties, review rental applications, keep track of rent and update maintenance requests. Tenants browse and search available homes, apply for one, follow their applications, see their rent history (including overdue months) and report repairs. An admin can view and delete user accounts, remove bad listings with a reason, and read the admin and security logs.

This repository is the backend: a REST API built with Node.js, Express and MySQL, using an MVC structure (routes, controllers and models). It sends and receives JSON, runs over HTTPS with a self-signed certificate, and keeps users logged in with a JWT stored in an HttpOnly, Secure, SameSite cookie, backed by a sessions table in the database.

The frontend is in a separate repository: https://github.com/OmarMahmoudd101/EstateEase-Frontend

## Features

- Sign up, log in and log out, with bcrypt password hashing and a strong password rule
- JWT login cookie checked against a server-side session, so logging out ends the session
- Login tokens bound to the browser, machine and site that logged in
- Rate limiting on failed logins and on all requests
- Property listings with search by area, plus cookies that remember recent searches and the last viewed property
- Rental applications (Pending, Approved, Rejected, Ended), rent tracking with automatic Overdue status, and maintenance requests
- Landlords can end a tenancy so a property can be rented again
- Notifications saved in the database, which the frontend checks for every 15 seconds
- Admin tools with every action logged, and a security log of logins, failed logins and rejected tokens
- A server-side countdown to the Avengers: Doomsday release in Egypt

## Packages used

- express: web server and routing
- mysql2: connection pool to MySQL with prepared statements
- dotenv: reads settings and secrets from the .env file
- bcrypt: password hashing
- jsonwebtoken: creates and checks login tokens
- cookie-parser: reads cookies from requests
- cors: allows only the frontend to call the API with its cookie
- express-rate-limit: limits failed logins and overall requests

The frontend uses Bootstrap 5.3.3 from the jsDelivr CDN. Node's built-in https, crypto, fs and path modules are also used.

## How to run it

You need Node.js, MySQL Server and Git for Windows (which includes openssl).

1. Clone this repository and install the packages:

   ```bash
   git clone https://github.com/OmarMahmoudd101/EstateEase.git
   cd EstateEase/backend
   npm install
   ```

2. Create the database and a user for the app. In MySQL Workbench, logged in as root, run:

   ```sql
   CREATE DATABASE estateease;
   CREATE USER 'estateease_app'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON estateease.* TO 'estateease_app'@'localhost';
   ```

   The app only gets the permissions it needs on its own database.

3. Copy `backend/.env.example` to `backend/.env` and fill it in: the database password from step 2, a long random `JWT_SECRET`, and the admin account details.

4. Make the self-signed certificate. In Git Bash, inside the `backend` folder:

   ```bash
   mkdir certs
   openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/key.pem -out certs/cert.pem -days 365 -subj "//CN=127.0.0.1" -addext "subjectAltName=IP:127.0.0.1"
   ```

   The `certs` folder is in `.gitignore`, so the private key never goes to GitHub.

5. Start the server:

   ```bash
   node server.js
   ```

   It creates the tables and the admin account on first run, then shows `Server running at https://127.0.0.1:5000`.

6. Open https://127.0.0.1:5000/countdown in the browser once. It will warn that the connection isn't private, because the certificate is self-signed. Click Advanced and continue. After that, the frontend can talk to the backend.

Then set up the frontend by following its README.

## Testing the API

`EstateEase.postman_collection.json` in this repository has every API request, grouped by feature. Import it into Postman and turn off "SSL certificate verification" in Postman's settings, since the certificate is self-signed.

## Notes

- Notifications use HTTP polling, following the module leader's instruction not to use WebSockets.
- Property images are added as links, following the module team's advice to simulate uploads with text instead of using an upload package.