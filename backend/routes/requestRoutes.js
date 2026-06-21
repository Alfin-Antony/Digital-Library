const express = require("express");

const router = express.Router();
const protect = require("../middleware/authMiddleware");
const requestController =
require("../controllers/requestController");

router.post(
  "/borrow",protect,
  requestController.borrowBook
);
router.get("/", protect, requestController.getBorrowRequests);
router.get("/myborrowed", protect, requestController.getMyBorrowedBooks);
router.put(
  "/:id/approve",protect,
  requestController.approveRequest
);
router.put(
  "/:id/reject",protect,
  requestController.rejectRequest
);
router.put(
  "/:id/return",protect,
  requestController.returnBook
);

module.exports = router;