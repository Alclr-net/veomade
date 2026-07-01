import mongoose from "mongoose";
import { Tweets } from "../models/tweet.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const createTweetService = async (content, userId) => {
  try {
    const data = await Tweets.create({
      content: content,
      owner: userId,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again");
  }
};
export const getTweetsService = async (userId) => {
  try {
    const data = await Tweets.find({
      owner: userId,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again");
  }
};
export const updateTweetService = async (tweetId, content, userId) => {
  try {
    const data = await Tweets.findOneAndUpdate(
      { _id: tweetId, owner: userId },
      { $set: { content: content } },
      { new: true }
    );
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again");
  }
};
export const deleteTweetService = async (id, userId) => {
  try {
    const data = await Tweets.findOneAndDelete({
      _id: id,
      owner: userId,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again");
  }
};
