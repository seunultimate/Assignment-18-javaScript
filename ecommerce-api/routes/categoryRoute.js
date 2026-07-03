const express = require("express");
const routes = express.Router();

const {createCategory, getCategories} = require("../controllers/categoryController");

routes.post("/", createCategory);
routes.get("/", getCategories);

module.exports = routes;