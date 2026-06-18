const sharp = require('sharp');
const cloudinary = require('../config/cloudinary');

exports.uploadToCloudinary = async (req, res) => {
    try{
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "ASSIGNMENT-16-JAVASCRIPT"
        });
        res.status(200).json({
            success: true,
            message: "File uploaded to Cloudinary successfully",
            file: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error uploading file to Cloudinary"
        });
    }
};

exports.processImage = async (req, res) => {
    try {
        const OutputFile = `processed-${Date.now()}.webp`;
        await sharp(req.file.path)
            .resize(800, 600)
            .webp({ quality: 80 })
            .toFile(`backend-task/processed/${OutputFile}`);

            res.status(200).json({
                success: true,
                message: "Image processed successfully",
                file: OutputFile
            }); 
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error processing image"
        });
    }
};

exports.uploadSingleFile = (req, res) => {
    res.status(200).json({
        success: true,
        message: "File uploaded successfully",
        file: req.file
    });
}

exports.uploadMultipleFiles = (req, res) => {
    res.status(200).json({
        success: true,
        message: "Files uploaded successfully",
        files: req.files
    });
}
