const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({

  title: String,

  author: String,

  genre: String,

  description: String,

  image: String,

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  status: {
    type: String,
    default: "Available"
  }

});

module.exports = mongoose.model("Book", bookSchema);
