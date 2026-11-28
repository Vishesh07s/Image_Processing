import pool from "../config/db.js";
import fs from "fs/promises";
import path from "path";
import { projectRoot } from "../utils/path.js";
import imageQueue from "../queues/image.queue.js";
import { all } from "axios";

const getImages = async (req, res) => {
  const result = await pool.query("SELECT * FROM images");

  res.json({
    message: "All images",
    data: result.rows,
  });
};

const getImagesById = async (req, res) => {
  const id = req.params.id;
  let analytics = null;

  const result = await pool.query("SELECT * FROM images WHERE id=$1", [id]);
  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "Image Not Found",
    });
  }
  const image = result.rows[0];
  if (image.processed_size != null && image.status === "completed") {
    const originalSize = Number(image.size);
    const processedSize = Number(image.processed_size);
    const savedBytes = originalSize - processedSize;
    const reductionPercentage = (savedBytes / originalSize) * 100;

    analytics = {
      originalSize,
      processedSize,
      savedBytes,
      reductionPercentage: Number(reductionPercentage.toFixed(2)),
    };
  }
  res.json({
    message: "Image found",
    data: image,
    analytics,
  });
};

const createImage = async (req, res) => {
  console.log(req.body);
  const result = await pool.query(
    `INSERT INTO images
    (original_name,filename,mimetype,size,path)
    VALUES ($1,$2,$3,$4,$5)
    RETURNING *`,
    [
      req.file.originalname,
      req.file.filename,
      req.file.mimetype,
      req.file.size,
      req.file.path,
    ],
  );
  res.status(201).json({
    message: "Image uploaded successfully",
    data: result.rows[0],
  });
};

const deleteImage = async (req, res) => {
  const id = req.params.id;
  const result = await pool.query("SELECT * FROM images WHERE id = $1", [id]);
  if (result.rows.length == 0) {
    return res.status(404).json({
      message: "Image Not Found",
    });
  }
  const image = result.rows[0];
  const filePath = path.join(projectRoot, image.path);
  try {
    await fs.unlink(filePath);
  } catch (err) {
    console.error("File deletion failed:", err.message);
    return res.status(500).json({
      message: "Failed to delete image file",
    });
  }

  await pool.query("DELETE FROM images WHERE id=$1", [id]);
  return res.status(200).json({
    message: "Image deleted successfully",
  });
};

const getJobStatus = async (req, res) => {
  const jobId = req.params.id;
  const job = await imageQueue.getJob(jobId);
  if (!job) {
    return res.status(404).json({
      message: "Job not found",
    });
  }
  const state = await job.getState();
  const progress = job.progress;

  return res.status(200).json({
    message: "Job status fetched successfully",
    data: {
      jobId: job.id,
      state: state,
      progress: progress,
      attemptsMade: job.attemptsMade,
    },
  });
};

const processImage = async (req, res) => {
  console.log("Request Body:", req.body);
  console.log("Requested format:", req.body.format);
  const imageId = req.params.id;
  const {
    width = 500,
    height = 324,
    fit = "cover",
    format = "jpeg",
    compression = "medium",
  } = req.body ?? {}; //destructuring used, if user doesnt provide dimesnsion , default dimensions 500*324
  //height and width input validation
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 8000 ||
    height > 8000
  ) {
    return res.status(400).json({
      message: "Width and height must be integers between 1 and 8000",
    });
  }
  //FIT VALIDATION
  const allowedFits = ["cover", "contain", "fill", "inside", "outside"];
  if (!allowedFits.includes(fit)) {
    return res.status(400).json({
      message: "Invalid fit strategy",
      allowedFits: allowedFits,
    });
  }

  //FORMAT VALIDATION
  const allowedFormats = ["jpeg", "png", "webp"];
  if (!allowedFormats.includes(format)) {
    return res.status(400).json({
      message: "Invalid output format",
      allowedFormats: allowedFormats,
    });
  }
  // COMPRESSION VALIDATION
  const allowedCompressions = ["low", "medium", "high"];

  if (!allowedCompressions.includes(compression)) {
    return res.status(400).json({
      message: "Invalid compression level",
      allowedCompressions,
    });
  }
  const result = await pool.query("SELECT id FROM images WHERE id = $1", [
    imageId,
  ]);
  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "Image not found",
    });
  }
  const job = await imageQueue.add("resize-image", {
    imageId,
    width,
    height,
    fit,
    format,
    compression,
  }); //resize image is job name & imageId,width,height can be accessed using job.data
  return res.status(202).json({
    //202 -> requested accepted but processing pending or ongoing
    message: "Image processing queued successfully",
    data: {
      imageId: imageId,
      jobId: job.id,
    },
  });
};

const downloadImage = async (req, res) => {
  const id = req.params.id;

  const result = await pool.query("SELECT * FROM images WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "Image not found",
    });
  }
  const image = result.rows[0];
  if (image.status !== "completed" || !image.processed_path) {
    return res.status(409).json({
      message: "Processed image is not available",
    });
  }
  return res.download(image.processed_path);
};

const previewImage = async (req, res) => {
  const id = req.params.id;

  const result = await pool.query("SELECT * FROM images WHERE id = $1", [id]);
  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "Image not found",
    });
  }
  const image = result.rows[0];
  if (image.status != "completed" || !image.processed_path) {
    return res.status(409).json({
      message: "Processed image is not available",
    });
  }
  return res.sendFile(image.processed_path);
};

export {
  getImages,
  getImagesById,
  createImage,
  deleteImage,
  getJobStatus,
  processImage,
  downloadImage,
  previewImage,
};
