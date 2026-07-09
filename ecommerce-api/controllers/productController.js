const Product = require("../models/Product");
const Category = require("../models/Category");

// Sorting options
const sortOptions = {
  newest: "-createdAt",
  oldest: "createdAt",
  priceLow: "price",
  priceHigh: "-price",
  rating: "-rating",
};

// ==============================
// Create Product
// ==============================
const createProduct = async (req, res) => {
  try {
    // Check if category exists
    const category = await Category.findById(req.body.category);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const product = await Product.create(req.body);
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==============================
// Get All Products
// ==============================
const getProducts = async (req, res) => {
  try {
    let query = {};

    // Brand Filter
    if (req.query.brand) {
      query.brand = req.query.brand;
    }

    // Category Filter
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Search
    if (req.query.search) {
      query.name = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    // Price Range
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};

      if (req.query.minPrice) {
        query.price.$gte = Number(req.query.minPrice);
      }

      if (req.query.maxPrice) {
        query.price.$lte = Number(req.query.maxPrice);
      }
    }

    // Rating
    if (req.query.rating) {
      query.rating = {
        $gte: Number(req.query.rating),
      };
    }

    // Stock
    if (req.query.stock === "true") {
      query.stock = {
        $gt: 0,
      };
    }

    // Pagination
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Count documents
    const totalProducts = await Product.countDocuments(query);

    // Fetch Products
    const products = await Product.find(query)
      .populate("category")
      .sort(sortOptions[req.query.sort] || "-createdAt")
      .skip(skip)
      .limit(limit)
      .lean();

    const totalPages = Math.ceil(totalProducts / limit);

    res.status(200).json({
      success: true,
      totalProducts,
      totalPages,
      currentPage: page,
      limit,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==============================
// Get Single Product
// ==============================
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("category");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid Product ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==============================
// Update Product
// ==============================
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid Product ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==============================
// Delete Product
// ==============================
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid Product ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// ==============================
// Dashboard Statistics
// ==============================
const dashboardStats = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: "$price" },
          highestPrice: { $max: "$price" },
          lowestPrice: { $min: "$price" },
          totalStock: { $sum: "$stock" },
        },
      },
    ]);

    const productsByCategory = await Product.aggregate([
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      {
        $unwind: "$categoryInfo",
      },
      {
        $group: {
          _id: "$categoryInfo.name",
          totalProducts: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          totalProducts: -1,
        },
      },
    ]);

    const productsByBrand = await Product.aggregate([
      {
        $group: {
          _id: "$brand",
          totalProducts: {
            $sum: 1,
          },
          averagePrice: {
            $avg: "$price",
          },
        },
      },
      {
        $sort: {
          totalProducts: -1,
        },
      },
    ]);

    const inventoryValue = await Product.aggregate([
      {
        $project: {
          name: 1,
          inventoryValue: {
            $multiply: ["$price", "$stock"],
          },
        },
      },
    ]);

    const expensiveProducts = await Product.aggregate([
      {
        $sort: {
          price: -1,
        },
      },
      {
        $limit: 5,
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: stats[0],
        productsByCategory,
        productsByBrand,
        inventoryValue,
        expensiveProducts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  dashboardStats,
};