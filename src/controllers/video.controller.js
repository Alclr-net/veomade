import { ApiErrors } from "../helpers/apiErrors.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import { asyncHandler } from "../helpers/asynchandlers.js";
import { isValidObjectId } from "mongoose";
import {
  searchVideoAcctoQuery,
  uploadVideoQuery,
  searchQueryVideoID,
  updateVideoService,
  videoDeleteService,
  videoToggleServices 
} from "../services/video.service.js";
import { cloudinaryUploads } from "../helpers/cloudinary.js";
const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy, sortType } = req.query;
  //TODO: get all videos based on query, sort, pagination
  if (!(query || sortBy || sortType || userId)) {
    return ApiErrors(404, {}, "Invalid Query!");
  }

  const queryDeatils = await searchVideoAcctoQuery({
    page,
    limit,
    query,
    sortBy,
    sortType,
    userId: req.user._id,
  });
  return res
    .status(200)
    .json(new ApiResponse(200, "Videos fetched successfully", queryDeatils));
});

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  // TODO: get video, upload to cloudinary, create video
  const videoFile = req.file ? `public/temp/${req.file.filename}` : undefined;
  if (!videoFile) {
    throw new ApiErrors(500, {}, "Internal Server Error");
  }
  const uploadQuery = await uploadVideoQuery({
    title,
    description,
    thumbnail: "public/temp/thumbnail.png",
    duration: 35,
    videoFile,
    id: req.user._id,
  });
  if (!uploadQuery) {
    throw new ApiErrors(404, {}, "Unauthorized request");
  }
  const uploadInstance = await cloudinaryUploads(videoFile);
  return res
    .status(200)
    .json(new ApiResponse(200, "successFully video image", uploadInstance));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  // TODO: get video by id
  const video = await searchQueryVideoID(videoId);
  if (!video) {
    throw new ApiErrors(404, {}, "Video not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "Video fetched successfully", video));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  // TODO: update video details like title, description, thumbnail
  const { title, description } = req.body;
  if (!isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid videoId");
  if (!title && !description && !req.file) {
    throw new ApiErrors(400, {}, "Nothing to update");
  }
  let uploadInstance;
  if (req.file) {
    const thumbnailFile = `public/temp/${req.file.filename}`;
    uploadInstance = await cloudinaryUploads(thumbnailFile);
    if (!uploadInstance) {
      throw new ApiErrors(500, {}, "Thumbnail upload failed retry Again!");
    }
  }
  const video = await updateVideoService({
    id: req.user._id,
    videoId,
    title,
    description,
    thumbnail: uploadInstance?.url,
  });
  return res.status(200).json(
    new ApiResponse(200, "Updated successfully", {
      ...video,
      cloudUri: uploadInstance,
    })
  );
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  console.log("video", videoId);
  // TODO: delete video
  if (!videoId) throw new ApiErrors(400, {}, "Invalid videoId");
  const deletedVideo = await videoDeleteService(req.user._id, videoId);
  console.log("deleted", deletedVideo);
  if (!deletedVideo) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "updated successFully", deletedVideo));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid videoId");
  if (!req.user) throw new ApiErrors(401, "Unauthorized Request");
  const data = await videoToggleServices(videoId, req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, "toggled successfully", data));
});

export {
  getAllVideos,
  publishAVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
