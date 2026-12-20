
const express = require("express");
const router = express.Router();
const Book = require("../models/Book");

// GET all books with search and pagination
router.get("/", async (req, res, next) => {
    try {
        const { author, genre } = req.query;

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 10));

        const filter = {};

        if (author) {
            filter.author = { $regex: author, $options: "i" };
        }

        if (genre) {
            filter.genre = { $regex: genre, $options: "i" };
        }

        const books = await Book.find(filter)
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Book.countDocuments(filter);

        res.status(200).json({
            totalBooks: total,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            books
        });
    } catch (error) {
        next(error);
    }
});

// GET single book by ID
router.get("/:id", async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json(book);
    } catch (error) {
        next(error);
    }
});

// POST add a new book
router.post("/", async (req, res, next) => {
    try {
        const { title, author, price } = req.body;

        if (!title || !author || price === undefined || price === null || price === "") {
            return res.status(400).json({
                message: "Title, author and price are required"
            });
        }

        const book = await Book.create(req.body);

        res.status(201).json({
            message: "Book added successfully",
            book
        });
    } catch (error) {
        next(error);
    }
});

// PUT update a book
router.put("/:id", async (req, res, next) => {
    try {
        const { title, author, price } = req.body;

        if (!title || !author || price === undefined || price === null || price === "") {
            return res.status(400).json({
                message: "Title, author and price are required"
            });
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({
            message: "Book updated successfully",
            book
        });
    } catch (error) {
        next(error);
    }
});

// DELETE a book
router.delete("/:id", async (req, res, next) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({
            message: "Book deleted successfully"
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
