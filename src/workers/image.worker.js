import { Worker } from "bullmq";
import path from "node:path";
import { uploadsPath, processedPath } from "../utils/path.js";
import sharp from "sharp";
import pool from "../config/db.js";

//importing worker class from bullmq, worker created
const worker = new Worker(
  "image-processing",
  async (job) => {
    const {
      imageId,
      width = 500,
      height = 324,
      fit = "cover",
      format = "jpeg",
      compression = "medium",
    } = job.data;

    const qualityMap = {
      low: 90,
      medium: 75,
      high: 50,
    };

    const pngCompressionMap = {
      //png supports lossless compression so we will use compressionlevel for png
      low: 3,
      medium: 6,
      high: 9,
    };

    console.log("Job data:", job.data);
    console.log("Received format:", format);

    await job.updateProgress(0);

    try {
      const result = await pool.query(
        `SELECT id,filename,path,mimetype
      FROM images
      WHERE id=$1`,
        [imageId],
      );
      if (result.rows.length === 0) {
        throw new Error(`Image not found: ${imageId}`);
      }

      await pool.query(
        "UPDATE images SET status = 'processing' WHERE id = $1",
        [imageId],
      );

      await job.updateProgress(25);
      console.log("Progress updated:", job.progress);

      // console.log(result.rows);
      const image = result.rows[0];
      const inputPath = path.join(uploadsPath, image.filename);
      //this path will be used by sharp for img manipulation

      const extension = format === "jpeg" ? "jpg" : format;
      const outputPath = path.join(
        processedPath,
        `image-${image.id}.${extension}`,
      );
      //this path will store resized image after sharp has done its work
      console.log("Starting Sharp:", inputPath, "->", outputPath);

      let pipeline = sharp(inputPath).resize(width, height, { fit: fit });
      if (format === "jpeg") {
        pipeline = pipeline.flatten({
          background: "#ffffff",
        });
      } //flatten is used when we convert from PNG,WEBP to JPEG and PNG,WEBP images have tranparent BG
      const options =
        format === "png"
          ? { compressionLevel: pngCompressionMap[compression] }
          : { quality: qualityMap[compression] };

      const info = await pipeline.toFormat(format, options).toFile(outputPath); //.toFile triggers sharp processing
      console.log(info);

      await job.updateProgress(75);

      console.log("Sharp processing finished");
      await pool.query(
        "UPDATE images SET processed_path = $1, processed_size = $2 WHERE id = $3",
        [
          outputPath,
          info.size,
          image.id,
          //adding output image path to processedpath column
        ],
      );
      await pool.query("UPDATE images SET status = 'completed' WHERE id = $1", [
        imageId,
      ]);
      await job.updateProgress(100);
      return {
        imageId: image.id,
        outputPath: outputPath,
      };
    } catch (err) {
      console.error("Image processing failed:", err);
      try {
        await pool.query("UPDATE images SET status = 'failed' WHERE id = $1", [
          imageId,
        ]);
      } catch (error) {
        console.error("Failed to update image status:", error);
      }
      throw err;
    }
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  },
);
