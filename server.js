
const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// JSON middleware
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(
        `${req.method} ${req.originalUrl} - ${new Date().toLocaleString()}`
    );
    next();
});

// Welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Online Bookstore Management API"
    });
});

// Book API routes
app.use("/api/books", require("./routes/books"));

// Invalid route handler
app.use((req, res, next) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    if (err.name === "CastError") {
        return res.status(400).json({
            message: "Invalid book ID"
        });
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: err.message
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });
