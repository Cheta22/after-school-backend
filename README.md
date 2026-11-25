# After-School Classes Backend

This project is the backend for an after-school classes application called LearnSpace.

It provides a REST API built with Node.js, Express and MongoDB Atlas. The API manages lessons, teachers, student orders, lesson searches and enrolment information.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- JavaScript
- CORS
- dotenv

## Features

- Retrieve all available lessons.
- Search lessons by attributes such as subject, location, price and availability.
- Retrieve teachers and their associated lessons.
- Update lesson information.
- Submit student orders.
- Retrieve enrolment counts for individual lessons.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/lessons` | Retrieve all lessons |
| GET | `/search?q=` | Search for lessons |
| GET | `/teachers` | Retrieve teachers and their lessons |
| PUT | `/lessons/:id` | Update lesson information |
| POST | `/orders` | Submit a student order |
| GET | `/enrolment/:lessonid` | Retrieve enrolment count for a lesson |


## Installation and Setup

1. Clone the repository.
2. Install the project dependencies:

   npm install

3. Create a `.env` file in the project root.
4. Add your MongoDB connection string:

   MONGODB_URI=your_mongodb_connection_string

5. Start the backend server:

   node server.js

The server runs on port 3000.

## Database

The application uses MongoDB Atlas with a database named `after_school`.

The database contains three collections:

- `lessons` – stores lesson details, prices, available spaces and teacher associations.
- `teachers` – stores teacher information.
- `orders` – stores student orders and purchased lessons.