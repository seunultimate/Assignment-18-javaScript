const express = require('express')
const routes = express.Router()
const app = express();
const PORT = process.env.PORT || 4000
const productRoute = require("./routes/productRoute");
const categoryRoute = require("./routes/categoryRoute");
const orderRoute = require("./routes/orderRoute")

require('dotenv').config()

const connectDB = require("./config/db")
connectDB()

app.use(express.json())
app.use("/api/products", productRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/orders", orderRoute)

app.listen(PORT, ()=>{
    console.log(`server is running on ${PORT}`)
})