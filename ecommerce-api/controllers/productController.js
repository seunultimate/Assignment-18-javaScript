const Product = require("../models/Product");

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};


//Get all products
const getProducts = async (req, res) => {
  try {

    let query = {};

    if (req.query.brand) {
      query.brand = req.query.brand;
    }

    if (req.query.category) {
      query.category = req.query.category;
    }

    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};

      if (req.query.minPrice) {
        query.price.$gte = Number(req.query.minPrice);
      }

      if (req.query.maxPrice) {
        query.price.$lte = Number(req.query.maxPrice);
      }
    }

    if (req.query.rating) {
      query.rating = {
        $gte: Number(req.query.rating),
      };
    }

    if (req.query.search) {
      query.name = {
        $regex: req.query.search,
        $options: "i",
      };
    }

    let productQuery = Product.find(query).populate("category");

    if (req.query.sort) {
      productQuery = productQuery.sort(req.query.sort);
    } else {
      productQuery = productQuery.sort("-createdAt");
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    productQuery = productQuery.skip(skip).limit(limit);

    const products = await productQuery;

    res.status(200).json({
      success: true,
      count: products.length,
      page,
      limit,
      data: products,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

//Get a product by ID
const getProduct = async (req, res) =>{
  try{
    const product = await Product.findById(req.params.id).populate("category")
    if(!product){
      res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    } res.status(200).json({
      success: true,
      data: product
    })
  } catch(error){
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}


//update products
const updateProduct = async (req,res)=>{
    try{
        const product = await Product.findByIdAndUpdate(
            req.params.id, req.body,

            {
                new:true,
                runValidators:true
            }
        );

        if(!product){
            return res.status(404).json({
                success:false,
                message:"Product not found"
            });

        }
        res.status(200).json({
            success:true,
            data:product
        });
    }

    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
}


//deleteProducts
const deleteProduct = async (req, res) =>{
  try{
    const product = await Product.findByIdAndDelete(req.params.id)
    if(!product){
      res.status(404).json({
        success: false,
        message: 'Product is not found'
      })
    } 
    res.status(200).json({
      success: true,
      message: 'Product deleted successfuly'
    })
  }catch(error){
    res.status(500).json({
      success: false,
      message: 'Internal server error', message: error.message
    })
  }
}


const dashboardStats = async (req, res) => {
  try {

    const stats = await Product.aggregate([
      {
        $group: {
          _id: null,

          totalProducts: {
            $sum: 1,
          },

          averagePrice: {
            $avg: "$price",
          },

          highestPrice: {
            $max: "$price",
          },

          lowestPrice: {
            $min: "$price",
          },

          totalStock: {
            $sum: "$stock",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: stats[0],
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }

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

};

module.exports = { createProduct, getProducts, getProduct, updateProduct, deleteProduct, dashboardStats
};