const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const connectDB = require("./config/db").default;

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(require("path").join(__dirname, "uploads")));

app.listen(5000, () => {
  console.log("Server Running");
});

app.use(
 "/api/auth",
 require("./routes/authRoutes")
);

app.use("/api/books", require("./routes/bookRoutes"));
app.use(
  "/api/requests",
  require("./routes/requestRoutes")
);