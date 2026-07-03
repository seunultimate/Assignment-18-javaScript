const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  dashboardStats,
} = require("../controllers/productController");

// Dashboard
router.get("/dashboard", dashboardStats);

// Products
router
  .route("/")
  .post(createProduct)
  .get(getProducts);

// Single Product
router
  .route("/:id")
  .get(getProduct)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;