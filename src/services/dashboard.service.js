import { User } from "../models/user.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const dashBoardStatsService = async (id) => {
  try {
    const data = await User.aggregate([
      { $match: { _id: id } },
      {
        $lookup: {
          from: "videos",
          localField: "_id",
          foreignField: "owner",
          as: "allVideosUploadedData",
          pipeline: [
            {
              $match: { isPublished: true },
            },
            {
              $project: {
                views: 1,
                likes: 1,
              },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "subscriptions",
          localField: "_id",
          foreignField: "channels",
          as: "subscribers",
        },
      },
      {
        $addFields: {
          totalLikes: { $sum: "$allVideosUploadedData.likes" },
          totalViews: { $sum: "$allVideosUploadedData.views" },
          subscriberCount: { $size: "$subscribers" },
          totalChannelVideos: { $size: "$allVideosUploadedData" },
        },
      },
      {
        $project: {
          username: 1,
          avatar: 1,
          coverImage: 1,
          totalLikes: 1,
          totalViews: 1,
          subscriberCount: 1,
          totalChannelVideos: 1,
        },
      },
    ]);
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const dashBoardVideoService = async (id) => {
  try {
    const data = await User.aggregate([
      { $match: { _id: id } },
      {
        $lookup: {
          from: "videos",
          localField: "_id",
          foreignField: "owner",
          as: "userVideosData",
          pipeline: [
            {
              $project: {
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                description: 1,
                views: 1,
                likes: 1,
                duration: 1,
              },
            },
          ],
        },
      },
      {
        $addFields: {
          videosCount: { $size: "$userVideosData" },
        },
      },
      {
        $project: {
          username: 1,
          avatar: 1,
          videosCount:1,
          userVideosData: 1,
        },
      },
    ]);
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
