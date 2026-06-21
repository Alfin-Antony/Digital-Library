const mongoose = require("mongoose");

const borrowRequestSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
    required: true
  },

  status: {
    type: String,
    default: "Pending"
  },

  requestDate: {
    type: Date,
    default: Date.now
  },

  requestedDate: {
    type: Date
  },

  approvedDate: {
    type: Date
  },

  rejectedAt: {
    type: Date
  }

});

module.exports =
mongoose.model("BorrowRequest", borrowRequestSchema);