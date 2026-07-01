import mongoose, { isValidObjectId } from "mongoose";
import { ApiResponse } from "../helpers/apiResponses.js";
import { asyncHandler } from "../helpers/asynchandlers.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import {
  toggleLikeServices,
  toggleCommentServices,
  toggleTweetService,
  likedVideoService
} from "../services/like.service.js";
const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: toggle like on video
  if (!isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid VideoID!");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request!");
  const toggleStatus = await toggleLikeServices(videoId, req.user._id);
  res.status(200).json(
    new ApiResponse(200, "Like toggle successfully", {
      likeToggleStatus: toggleStatus,
    })
  );
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  //TODO: toggle like on comment
  if (!isValidObjectId(commentId))
    throw new ApiErrors(400, {}, "Invalid VideoID!");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request!");
  const toggleStatus = await toggleCommentServices(commentId, req.user._id);
  res.status(200).json(
    new ApiResponse(200, "Comment like toggle successfully", {
      commentToggleStatus: toggleStatus,
    })
  );
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  //TODO: toggle like on tweet
  if (!isValidObjectId(tweetId))
    throw new ApiErrors(400, {}, "Tweet ID isn't valid.");
  if (!req.user._id) throw new ApiErrors(404, {}, "Unauthorized Request");
  const toggleStatus = await toggleTweetService(tweetId, req.user._id);
  res.status(200).json(
    new ApiResponse(200, "Tweet like toggle successfully", {
      commentToggleStatus: toggleStatus,
    })
  );
});

const getLikedVideos = asyncHandler(async (req, res) => {
  //TODO: get all liked videos
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const likedVideos = await likedVideoService(req.user._id);
  res
    .status(200)
    .json(
      new ApiResponse(200, "Liked videos fetched successfully", likedVideos)
    );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
