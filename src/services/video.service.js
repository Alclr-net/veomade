import { User } from "../models/user.model.js";
import { Video } from "../models/video.model.js";
import { Playlist } from "../models/playlist.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const searchVideoAcctoQuery = async ({
  page,
  limit,
  query,
  sortBy,
  sortType,
  userId,
}) => {
  try {
    if (!sortType || !["channel", "video", "playlist"].includes(sortType)) {
      throw new ApiErrors(
        400,
        {},
        "Invalid sortType. Must be 'channel', 'video', or 'playlist'"
      );
    }
    if (!userId) {
      throw new ApiErrors(400, {}, "User ID is required");
    }
    const userObjectId =
      typeof userId === "string" ? new mongoose.Types.ObjectId(userId) : userId;
    const sortOptions = {
      recent: { createdAt: -1 },
      mostLiked: { likes: -1 },
      mostViewed: { views: -1 },
    };
    const skip = (page - 1) * limit;
    const pipeline = [];
    let collection;
    if (sortType === "channel") {
      collection = User;
      const matchStage = {
        username: { $regex: query, $options: "i" },
      };
      const join1 = {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channels",
        as: "subscribers",
      };
      const fieldsAddition = {
        subscriberCount: {
          $size: "$subscribers",
        },
        isFollow: {
          $cond: {
            if: { $in: [userId, "$subscribers.subscriber"] },
            then: true,
            else: false,
          },
        },
      };
      const userSortingMethods = (sort) => {
        if (!sort || sort === "recent") {
          return { createdAt: -1 };
        } else if (sort === "mostLiked" || sort === "mostViewed") {
          return { subscriberCount: -1 };
        }
        return { createdAt: -1 };
      };
      const projection = {
        username: 1,
        avatar: 1,
        createdAt: 1,
        subscriberCount: 1,
        isFollow: 1,
      };
      pipeline.push({ $match: matchStage });
      pipeline.push({ $lookup: join1 });
      pipeline.push({ $addFields: fieldsAddition });
      pipeline.push({ $sort: userSortingMethods(sortBy) });
      pipeline.push({ $project: projection });
      pipeline.push({ $skip: skip });
      pipeline.push({ $limit: limit });
    } else if (sortType === "video") {
      collection = Video;
      const matchStage = {
        isPublished: true,
        $or: [
          { title: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
        ],
      };

      const join1 = {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "videoOwnerDetails",
        pipeline: [
          {
            $project: {
              username: 1,
              avatar: 1,
            },
          },
        ],
      };
      const join2 = {
        from: "users",
        let: { videoId: "$_id" },
        pipeline: [
          { $match: { _id: userObjectId } },
          {
            $project: {
              _id: 0,
              watchInfo: {
                isWatched: {
                  $cond: {
                    if: { $in: ["$$videoId", "$watchHistory"] },
                    then: true,
                    else: false,
                  },
                },
              },
            },
          },
        ],
        as: "watchInfo",
      };
      const join3 = {
        from: "likes",
        let: { videoId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$video", "$$videoId"] },
                  { $eq: ["$likedby", userObjectId] },
                ],
              },
            },
          },
          { $project: { _id: 1 } },
        ],
        as: "likedInfo",
      };
      const fieldsAddition = {
        isWatched: { $first: "$watchInfo.watchInfo.isWatched" },
        isLiked: { $gt: [{ $size: "$likedInfo" }, 0] },
        totalLikes: { $size: "$likedInfo" },
      };
      const sorting = sortOptions[sortBy];
      const projection = {
        videoFile: 1,
        thumbnail: 1,
        title: 1,
        description: 1,
        views: 1,
        likes: 1,
        createdAt: 1,
        videoOwnerDetails: 1,
        isWatched: 1,
        isLiked: 1,
        totalLikes: 1,
      };
      pipeline.push({ $match: matchStage });
      pipeline.push({ $lookup: join1 });
      pipeline.push({ $lookup: join2 });
      pipeline.push({ $lookup: join3 });
      pipeline.push({ $addFields: fieldsAddition });
      pipeline.push({ $sort: sorting });
      pipeline.push({ $project: projection });
      pipeline.push({ $skip: skip });
      pipeline.push({ $limit: limit });
    } else if (sortType === "playlist") {
      collection = Playlist;
      const matchStage = {
        $or: [
          { name: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
        ],
      };

      const join1 = {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "playlistOwnerDetails",
        pipeline: [
          {
            $project: {
              username: 1,
              avatar: 1,
            },
          },
        ],
      };
      const join2 = {
        from: "videos",
        localField: "owner",
        foreignField: "owner",
        as: "playlistVideos",
        pipeline: [
          {
            $lookup: {
              from: "users",
              let: { videoId: "$_id" },
              pipeline: [
                { $match: { _id: userObjectId } },
                {
                  $project: {
                    watchInfo: {
                      isWatched: {
                        $cond: {
                          if: { $in: ["$$videoId", "$watchHistory"] },
                          then: true,
                          else: false,
                        },
                      },
                    },
                  },
                },
              ],
              as: "watchInfo",
            },
          },
          {
            $lookup: {
              from: "likes",
              let: { videoId: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$video", "$$videoId"] },
                        { $eq: ["$likedby", userObjectId] },
                      ],
                    },
                  },
                },
                { $project: { _id: 1 } },
              ],
              as: "likedInfo",
            },
          },
          {
            $addFields: {
              isWatched: { $first: "$watchInfo.watchInfo.isWatched" },
              isLiked: { $gt: [{ $size: "$likedInfo" }, 0] },
            },
          },
        ],
      };
      const fieldsAddition = {
        totalLikes: { $sum: "$playlistVideos.likes" },
        totalViews: { $sum: "$playlistVideos.views" },
      };
      const userSortingMethods = (sort) => {
        if (!sort || sort === "recent") {
          return { createdAt: -1 };
        } else if (sort === "mostLiked") {
          return { totalLikes: -1 };
        } else if (sort === "mostViewed") {
          return { totalViews: -1 };
        }
        return { createdAt: -1 };
      };
      const projection = {
        name: 1,
        playlistVideos: 1,
        description: 1,
        playlistOwnerDetails: 1,
      };
      pipeline.push({ $match: matchStage });
      pipeline.push({ $lookup: join1 });
      pipeline.push({ $lookup: join2 });
      pipeline.push({ $addFields: fieldsAddition });
      pipeline.push({ $sort: userSortingMethods(sortBy) });
      pipeline.push({ $project: projection });
      pipeline.push({ $skip: skip });
      pipeline.push({ $limit: limit });
    }

    const data = collection.aggregate(pipeline).exec();
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Something went wrong");
  }
};
export const uploadVideoQuery = async ({
  title,
  description,
  thumbnail,
  duration,
  videoFile,
  id,
}) => {
  try {
    const data = Video.insertOne({
      title: title,
      description: description,
      thumbnail: thumbnail,
      duration: duration,
      videoFile: videoFile,
      owner: id,
    });
    return data;
  } catch (error) {
    console.error(error);
  }
};
export const searchQueryVideoID = async (id) => {
  const data = await Video.findById(id);
  return data;
};
export const updateVideoService = async ({
  id,
  videoId,
  title,
  description,
  thumbnail,
}) => {
  const data = await Video.findOneAndUpdate(
    { _id: videoId, owner: id },
    { $set: { title: title, description: description, thumbnail: thumbnail } },
    { new: true }
  );
  return data;
};
export const videoDeleteService = async (id, videoId) => {
  const data = await Video.findOneAndDelete({ _id: videoId, owner: id });
  return data;
};
export const videoToggleServices = async (videoId, id) => {
  console.log("videoId", videoId);
  console.log("id", id);
  const data = await Video.findByIdAndUpdate(
    { _id: videoId, owner: id },
   [ { $set: { isPublished: { $not: "$isPublished" } } }],
    { new: true }
  );
  return data;
};
