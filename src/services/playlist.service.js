import mongoose from "mongoose";
import { Playlist } from "../models/playlist.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const playlistCreationService = async (name, description, userId) => {
  try {
    const data = await Playlist.create({
      name: name,
      description: description,
      owner: userId,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const getUserPlaylistService = async (id) => {
  try {
    const data = await Playlist.aggregate([
      { $match: { owner: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: "videos",
          localField: "videos",
          foreignField: "_id",
          as: "videosData",
          pipeline: [
            {
              $project: {
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                description: 1,
                duration: 1,
                views: 1,
                likes: 1,
                isPublished: 1,
              },
            },
          ],
        },
      },
      {
        $addFields: {
          playlistLength: { $size: "$videos" },
        },
      },
      {
        $project: {
          name: 1,
          description: 1,
          videosData: 1,
          playlistLength: 1,
        },
      },
    ]);
    console.log("userData", data);
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const getPlaylistService = async (id) => {
  try {
    const data = await Playlist.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: "videos",
          localField: "videos",
          foreignField: "_id",
          as: "videosData",
          pipeline: [
            {
              $project: {
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                description: 1,
                duration: 1,
                views: 1,
                likes: 1,
                isPublished: 1,
              },
            },
          ],
        },
      },
      {
        $addFields: {
          playlistLength: { $size: "$videos" },
        },
      },
      {
        $project: {
          name: 1,
          description: 1,
          videosData: 1,
          playlistLength: 1,
        },
      },
    ]);
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const addVideoToPlaylistService = async (playlistId, videoId) => {
  try {
    const data = await Playlist.findByIdAndUpdate(
      playlistId,
      {
        $push: { videos: videoId },
      },
      { new: true }
    );
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const videoRemovalPlaylistService = async (playlistId, videoId) => {
  try {
    const data = await Playlist.findByIdAndUpdate(
      playlistId,
      {
        $pull: { videos: videoId },
      },
      { new: true }
    );
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const deletePlaylistService = async (id, userId) => {
  try {
    const data = await Playlist.findOneAndDelete({
      _id: id,
      owner: userId,
    });
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
export const updatePlaylistService = async (id, name, description, userId) => {
  try {
    const data = await Playlist.findOneAndUpdate(
      {
        _id: id,
        owner: userId,
      },
      {
        $set: { name: name, description: description },
      },
      { new: true }
    );
    return data;
  } catch (error) {
    throw new ApiErrors(500, {}, "Retry Again!");
  }
};
