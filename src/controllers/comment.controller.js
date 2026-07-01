import mongoose, { isValidObjectId } from "mongoose";
import { asyncHandler } from "../helpers/asynchandlers.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import {
  commentsService,
  createCommentServices,
  updateCommentServices,
  deleteCommentService,
} from "../services/comment.service.js";

const getVideoComments = asyncHandler(async (req, res) => {
  //TODO: get all comments for a video
  const { videoId } = req.params;
  const { page, limit } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid VideoId");
  const comments = await commentsService(videoId, pageNum, limitNum);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Video comments fetched successfully", comments)
    );
});

const addComment = asyncHandler(async (req, res) => {
  // TODO: add a comment to a video
  const { videoId } = req.params;
  const { content } = req.body;
  if (!videoId) throw new ApiErrors(400, {}, "Invalid VideoId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request!");
  const createdComment = await createCommentServices(
    content,
    req.user._id,
    videoId
  );
  res
    .status(200)
    .json(
      new ApiResponse(200, "Comment created successfully!", createdComment)
    );
});

const updateComment = asyncHandler(async (req, res) => {
  // TODO: update a comment
  const { videoId } = req.params;
  const { content } = req.body;
  if (!videoId) throw new ApiErrors(400, {}, "Invalid VideoId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request!");
  const updatedComment = await updateCommentServices(
    content,
    req.user._id,
    videoId
  );
  res
    .status(200)
    .json(
      new ApiResponse(200, "Comment updated successfully!", updatedComment)
    );
});

const deleteComment = asyncHandler(async (req, res) => {
  // TODO: delete a comment
  const { videoId } = req.params;
  if (!videoId) throw new ApiErrors(400, {}, "Invalid VideoId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const deletedComments = await deleteCommentService(videoId, req.user._id);
  res
    .status(200)
    .json(
      new ApiResponse(200, "Comment deleted Successfully", deletedComments)
    );
});

export { getVideoComments, addComment, updateComment, deleteComment };
