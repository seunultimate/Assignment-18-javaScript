const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');

const {uploadSingleFile, uploadMultipleFiles, uploadToCloudinary, processImage} = require('../controllers/uploadController');

router.post("/single",
upload.single("file"), 
uploadSingleFile);  

router.post("/multiple",
upload.array("files", 5), 
uploadMultipleFiles);

router.post(
  "/process-image",
  upload.single("file"),
  processImage
);

router.post(
  "/cloud",
  upload.single("file"),
  uploadToCloudinary
);

module.exports = router;