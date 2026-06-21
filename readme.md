# 📚 Digital Library - MERN Stack Project

## Project Overview

Digital Library is a MERN Stack web application that allows users to manage their personal book collection and share books with other users through a borrow-request system.

Users can:

* Register and Login
* Add books to their personal library
* View their own books
* Browse books owned by other users
* Send borrow requests
* Approve or reject borrow requests
* Track sent and received requests

---

# Tech Stack

## Frontend

* React.js
* Vite
* React Router DOM
* Axios
* CSS

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* bcryptjs

---

# Project Structure

## Backend

backend/
│
├── controllers/
│ ├── authController.js
│ ├── bookController.js
│ └── requestController.js
│
├── middleware/
│ └── authMiddleware.js
│
├── models/
│ ├── User.js
│ ├── Book.js
│ └── BorrowRequest.js
│
├── routes/
│ ├── authRoutes.js
│ ├── bookRoutes.js
│ └── requestRoutes.js
│
├── config/
│ └── db.js
│
├── .env
├── server.js
└── package.json

## Frontend

frontend/
│
├── src/
│ │
│ ├── pages/
│ │ ├── Login.jsx
│ │ ├── Register.jsx
│ │ ├── Books.jsx
│ │ ├── Shelf.jsx
│ │ ├── AddBook.jsx
│ │ ├── Requests.jsx
│ │ └── SentRequests.jsx
│ │
│ ├── components/
│ │ ├── Header.jsx
│ │ └── Footer.jsx
│ │
│ ├── services/
│ │ └── api.js
│ │
│ ├── App.jsx
│ ├── main.jsx
│ └── App.css

---

# Features

## User Authentication

* User Registration
* User Login
* Password Encryption using bcrypt
* JWT Authentication

## Book Management

* Add New Book
* View My Books
* Update Book
* Delete Book

## Borrow Shelf

* View books owned by other users
* Send borrow request

## Request Management

* Incoming Requests
* Approve Request
* Reject Request
* View Sent Requests
* Return Book

---

# Database Collections

## Users

{
"name": "Alfin",
"email": "[alfin@gmail.com](mailto:alfin@gmail.com)",
"password": "hashedPassword"
}

## Books

{
"title": "Java Programming",
"author": "James Gosling",
"owner": "userId",
"status": "Available"
}

## BorrowRequests

{
"requester": "userId",
"owner": "ownerId",
"book": "bookId",
"status": "Pending"
}

---

# API Endpoints

## Authentication

POST /api/auth/register

POST /api/auth/login

---

## Books

GET /api/books

GET /api/books/available

GET /api/books/:id

POST /api/books

PUT /api/books/:id

DELETE /api/books/:id

---

## Borrow Requests

POST /api/requests/borrow

GET /api/requests/my-requests

GET /api/requests/sent

PUT /api/requests/:id/approve

PUT /api/requests/:id/reject

PUT /api/requests/:id/return

---

# Installation

## Clone Repository

git clone <repository-url>

## Backend Setup

cd backend

npm install

Create .env file:

PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/digitalLibrary

JWT_SECRET=DigitalLibrary@2026

Start Backend:

npm start

---

## Frontend Setup

cd frontend

npm install

npm run dev

Frontend runs on:

http://localhost:5173

Backend runs on:

http://localhost:5000

---

# Application Flow

User Login
↓
My Books
↓
Add Books
↓
Borrow Shelf
↓
Send Request
↓
Owner Receives Request
↓
Approve / Reject
↓
Borrower Sees Request Status

---

# Future Enhancements

* Book Search
* Category Filtering
* Notifications
* User Profile
* Fine Management
* Admin Dashboard
* Book Reviews and Ratings

---

# Developed By

Alfin Antony

B.Tech Student

SNM Institute of Management and Technology
