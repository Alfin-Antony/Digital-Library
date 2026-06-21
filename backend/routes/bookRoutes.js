const express = require("express");
const protect = require("../middleware/authMiddleware");
const router = express.Router();
const bookController = require("../controllers/bookController");

router.post("/", protect, bookController.upload.single("image"), bookController.addBook);
router.get("/", protect, bookController.getBooks);
router.get("/my", protect, bookController.getMyBooks);
router.get("/available", protect, bookController.getAvailableBooks);
router.get("/:id", protect, bookController.getBookById);
router.put("/:id", protect, bookController.upload.single("image"), bookController.updateBook);
router.delete("/:id", protect, bookController.deleteBook);
module.exports = router;
