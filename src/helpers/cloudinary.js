import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import "dotenv/config";
cloudinary.config({
   cloud_name:process.env.CLOUD_NAME,
  api_key:process.env.CLOUD_API,
  api_secret:process.env.CLOUD_SECRET,
  secure: true
})
export const cloudinaryUploads = async (file) => {
  try {
    if (!file) return null;
    const ext = path.extname(file).toLocaleLowerCase();
    let resourceType = "image"
    if([".mp4", ".mov", ".avi", ".webm", ".mkv"].includes(ext)){
      resourceType = "video"
    }
    const uploadResponse = await cloudinary.uploader.upload(file, {
      use_filename: true,
      unique_filename: false,
      overwrite: true,
        resource_type:resourceType,
    });
    console.log("file is uploaded successfully", uploadResponse.url);
    fs.unlinkSync(file);
    return uploadResponse;
  } catch (error) {
    fs.unlinkSync(file);
    console.error(error);
  }
};
