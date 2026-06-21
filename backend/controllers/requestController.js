const BorrowRequest =
require("../models/BorrowRequest");

const Book =
require("../models/Book");

exports.borrowBook = async (req, res) => {

  try {

    const { bookId, requestedDate } = req.body;

    const book = await Book.findById(bookId);

    if (!book) {

      return res.status(404).json({
        message: "Book Not Found"
      });

    }

    if (book.owner && book.owner.toString() === req.user.id) {

      return res.status(400).json({
        message: "You cannot borrow your own book"
      });

    }

    const existing = await BorrowRequest.findOne({
      user: req.user.id,
      book: bookId,
      status: { $in: ["Pending", "Approved"] }
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have an active request for this book"
      });
    }

    const request =
    await BorrowRequest.create({

      user: req.user.id,

      book: bookId,

      requestedDate: requestedDate || null

    });

    res.status(201).json({

      message: "Borrow Request Sent",

      request

    });

  } catch (error) {

    res.status(500).json({

      message: error.message

    });

  }

};

exports.getMyBorrowedBooks =
async (req, res) => {

  try {

    const requests = await BorrowRequest.find({
      user: req.user.id,
      status: "Approved"
    }).populate("book");

    res.json(requests);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.getBorrowRequests =
async (req, res) => {

  try {

    const mongoose = require("mongoose");

    const ownerId = new mongoose.Types.ObjectId(req.user.id);

    const myBooks = await Book.find(
      { owner: ownerId },
      "_id"
    );

    const myBookIds = myBooks.map(b => b._id);

    const requests =
    await BorrowRequest.find({ book: { $in: myBookIds } })
      .sort({ requestDate: -1 })
      .populate("user", "name email")
      .populate("book");

    res.json(requests);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.approveRequest =
async (req, res) => {

  try {

    const request =
    await BorrowRequest.findById(
      req.params.id
    );

    if (!request) {

      return res.status(404).json({
        message: "Request Not Found"
      });

    }

    request.status = "Approved";

    request.approvedDate = req.body.approvedDate || request.requestedDate || null;

    await request.save();

    await Book.findByIdAndUpdate(
      request.book,
      {
        status: "Borrowed"
      }
    );

    const updatedRequest = await BorrowRequest.findById(request._id)
      .populate("user", "name email")
      .populate("book");

    res.json({
      message: "Request Approved",
      request: updatedRequest
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.rejectRequest =
async (req, res) => {

  try {

    const request =
    await BorrowRequest.findById(
      req.params.id
    );

    if (!request) {

      return res.status(404).json({
        message: "Request Not Found"
      });

    }

    request.status = "Rejected";
    request.rejectedAt = new Date();
    await request.save();

    res.json({
      message: "Request Rejected"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.returnBook =
async (req, res) => {

  try {

    const request =
    await BorrowRequest.findById(
      req.params.id
    );

    if (!request) {

      return res.status(404).json({
        message: "Request Not Found"
      });

    }

    request.status = "Returned";

    await request.save();

    await Book.findByIdAndUpdate(
      request.book,
      {
        status: "Available"
      }
    );

    const updatedRequest = await BorrowRequest.findById(request._id)
      .populate("user", "name email")
      .populate("book");

    res.json({
      message: "Book Returned Successfully",
      request: updatedRequest
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};
