import mongoose, { isValidObjectId } from "mongoose";
import { ApiResponse } from "../helpers/apiResponses.js";
import { asyncHandler } from "../helpers/asynchandlers.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import {
  getTweetsService,
  createTweetService,
  updateTweetService,
  deleteTweetService,
} from "../services/tweet.service.js";

const createTweet = asyncHandler(async (req, res) => {
  //TODO: create tweet
  const { content } = req.body;
  if (!content) throw new ApiErrors(400, {}, "There is noting to create.");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const tweet = await createTweetService(content, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, "Tweet created successfully", tweet));
});

const getUserTweets = asyncHandler(async (req, res) => {
  // TODO: get user tweets
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const tweets = await getTweetsService(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, "Tweets fetched successfully.", tweets));
});

const updateTweet = asyncHandler(async (req, res) => {
  //TODO: update tweet
  const { tweetId } = req.query;
  const { content } = req.body;
  if (!isValidObjectId(tweetId) && !content)
    throw new ApiErrors(400, {}, "There is noting to create.");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const updatedTweet = await updateTweetService(tweetId,content, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, "Tweet created successfully", updatedTweet));
});

const deleteTweet = asyncHandler(async (req, res) => {
  //TODO: delete tweet
  const { tweetId } = req.query;
  if (!isValidObjectId(tweetId))
    throw new ApiErrors(400, {}, "Invalid Tweet Id");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const deletedTweet = await deleteTweetService(tweetId, req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, "Tweet deleted successfully.", deletedTweet));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
