const express = require("express");
const routes = express.Router();

const {createCategory, getCategories, getCategory, updateCategory, deleteCategory} = require("../controllers/categoryController");

routes
.route("/")
.post(createCategory)
.get(getCategories);

routes
.route("/:id")
.get(getCategory)
.put(updateCategory)
.delete(deleteCategory);

module.exports = routes;