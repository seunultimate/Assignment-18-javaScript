const Order = require("../models/Order");
const Product = require("../models/Product");

const createOrder = async (req, res) => {
  try {
    let totalPrice = 0;
    for (const item of req.body.products) {
    const product = await Product.findById(item.product);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with ID ${item.product} not found`,
      })
    }
    if (item.quantity > product.stock) {
    return res.status(400).json({
    success: false,
    message: `${product.name} has only ${product.stock} item(s) left in stock`,
  });
  }
    totalPrice += product.price * item.quantity;
    product.stock -= item.quantity;
    await product.save();
    }

    const order = await Order.create({
      customerName: req.body.customerName,
      customerEmail: req.body.customerEmail,
      products: req.body.products,
      totalPrice,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("products.product") .sort("-createdAt").lean();;

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getOrder = async (req, res) => {
  try {
   const order = await Order.findById(req.params.id)
    .populate({
    path: "products.product",
    select: "name price brand stock"
});

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });

  } catch (error) {
    if (error.name === "CastError") {
  return res.status(400).json({
    success: false,
    message: "Invalid Order ID",
  });
}
    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

const updateOrder = async (req, res) => {
  try {

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });

  } catch (error) {
    if (error.name === "CastError") {
  return res.status(400).json({
    success: false,
    message: "Invalid Order ID",
  });
   }
    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

const deleteOrder = async (req, res) => {
  try {

    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
module.exports = {
  createOrder, getOrders, getOrder, updateOrder, deleteOrder
};

