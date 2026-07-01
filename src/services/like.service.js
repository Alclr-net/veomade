import mongoose from "mongoose";
import { Likes } from "../models/likes.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const toggleLikeServices = async (videoId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const isExist = await Likes.findOne(
      {
        video: videoId,
        likedBy: userId,
      },
      null,
      { session }
    );
    if (isExist) {
      await Likes.findOneAndDelete(
        { video: videoId, likedBy: userId },
        { session }
      );
    } else {
      await Likes.create(
        [{
          video: videoId,
          likedBy: userId,
        }],
        { session }
      );
    }
    await session.commitTransaction();
    session.endSession();
    return isExist ? "Unlike" : "like";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const toggleCommentServices = async (commentId, userId) => {
  console.log(commentId,userId)
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const isExist = await Likes.findOne(
      {
        comment: commentId,
        likedBy: userId,
      },
      null,
      { session }
    );
    console.log(isExist)
    if (isExist) {
      await Likes.findOneAndDelete(
        { comment: commentId, likedBy: userId },
        { session }
      );
    } else {
      await Likes.create(
        [{
          comment: commentId,
          likedBy: userId,
        }],
        { session }
      );
    }
    await session.commitTransaction();
    session.endSession();
    console.log(isExist)
    return isExist ? "Unlike" : "like";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const toggleTweetService = async (tweetId, userId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const isExist = await Likes.findOne(
      {
        tweet: tweetId,
        likedBy: userId,
      },
      null,
      { session }
    );
    if (isExist) {
      await Likes.findOneAndDelete(
        { tweet: tweetId, likedBy: userId },
        { session }
      );
    } else {
      await Likes.create(
        [{
          tweet: tweetId,
          likedBy: userId,
        }],
        { session }
      );
    }
    await session.commitTransaction();
    session.endSession();
    return isExist ? "Unlike" : "like";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const likedVideoService = async (id) => {
  try {
    const data = await Likes.aggregate([
      { $match: { likedBy: id } },
      {
        $lookup: {
          from: "videos",
          localField: "video",
          foreignField: "_id",
          as: "likedVideosData",
          pipeline: [
            {
              $project: {
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                description: 1,
              },
            },
          ],
        },
      },
      {
        $project: {
          likedVideosData: 1,
        },
      },
    ]);
    return data;
  } catch (error) {
    new ApiErrors(500, {}, "Retry Again!");
  }
};
