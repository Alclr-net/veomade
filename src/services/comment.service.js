import mongoose, { isValidObjectId } from "mongoose";
import { Comment } from "../models/comment.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const commentsService = async (videoId, page, limit) => {
  try {
    const skip = (page - 1) * limit;
    console.log(skip, limit);
    const data = await Comment.aggregate([
      { $match: { video: new mongoose.Types.ObjectId(videoId) } },
      {
        $lookup: {
          from: "users",
          localField: "owner",
          foreignField: "_id",
          as: "userData",
          pipeline: [
            {
              $project: {
                username: 1,
                avatar: 1,
              },
            },
          ],
        },
      },
      {
        $unwind: "$userData",
      },
      {
        $project: {
          content: 1,
          userData: 1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
    ]);
    // const commentsData =[ {
    //     ...data[0],
    //     commentsCount:data.length
    // }]
    // return commentsData;
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const createCommentServices = async (content, id, videoId) => {
  try {
    const data = await Comment.create({
      content: content,
      video: videoId,
      owner: id,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const updateCommentServices = async (content, id, videoId) => {
  try {
    const data = await Comment.findOneAndUpdate(
      { video: videoId, owner: id },
      { $set: { content: content } },
      { new: true }
    );
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const deleteCommentService = async (videoId, id) => {
  try {
    const data = await Comment.findOneAndDelete({ video: videoId, owner: id });
    return data;
  } catch (error) {
    new ApiErrors(500, {}, "Retry Again!");
  }
};
