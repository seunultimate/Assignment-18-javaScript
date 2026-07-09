const express = require("express");
const app = express();

require("dotenv").config();

const connectDB = require("./config/db");

const productRoute = require("./routes/productRoute");
const categoryRoute = require("./routes/categoryRoute");
const orderRoute = require("./routes/orderRoute");

const PORT = process.env.PORT || 4000;

// Connect Database
connectDB();

// Middleware
app.use(express.json());

// Routes
app.use("/api/products", productRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/orders", orderRoute);

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});