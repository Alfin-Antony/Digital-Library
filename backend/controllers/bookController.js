const Book = require("../models/Book");
const BorrowRequest = require("../models/BorrowRequest");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

exports.upload = multer({ storage });

exports.getBooks = async (req, res) => {

  try {

    const books = await Book.find({ owner: req.user.id }).populate("owner", "name email");

    res.json(books);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.getAvailableBooks = async (req, res) => {

  try {

    const books = await Book.find({
      owner: { $ne: req.user.id },
      status: "Available"
    }).populate("owner", "name email");

    const activeRequests = await BorrowRequest.find({
      user: req.user.id,
      status: { $in: ["Pending", "Approved"] }
    }, "book");

    const activeBookIds = new Set(
      activeRequests.map(r => r.book.toString())
    );

    const oneMinAgo = new Date(Date.now() - 60 * 1000);

    const recentRejections = await BorrowRequest.find({
      user: req.user.id,
      status: "Rejected",
      rejectedAt: { $gte: oneMinAgo }
    }, "book rejectedAt");

    const rejectionMap = {};
    recentRejections.forEach(r => {
      rejectionMap[r.book.toString()] = r.rejectedAt;
    });

    const result = books.map(book => ({
      ...book.toObject(),
      request: activeBookIds.has(book._id.toString()) ? 1 : 0,
      rejectedAt: rejectionMap[book._id.toString()] || null
    }));

    res.json(result);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.getMyBooks = async (req, res) => {

  try {

    const books = await Book.find({ owner: req.user.id });

    res.json(books);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });
  }
};

exports.addBook = async (req, res) => {
  try {
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const book = await Book.create({ ...req.body, image, owner: req.user.id });
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBookById = async (req, res) => {

  try {

    const book = await Book.findById(req.params.id);

    if (!book) {

      return res.status(404).json({
        message: "Book Not Found"
      });

    }

    res.json(book);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.updateBook = async (req, res) => {

  try {

    const updateData = { ...req.body };
    if (req.file) updateData.image = `/uploads/${req.file.filename}`;

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!book) {

      return res.status(404).json({
        message: "Book Not Found"
      });

    }

    res.json(book);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.deleteBook = async (req, res) => {

  try {

    const book = await Book.findByIdAndDelete(
      req.params.id
    );

    if (!book) {

      return res.status(404).json({
        message: "Book Not Found"
      });

    }

    res.json({
      message: "Book Deleted Successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};
