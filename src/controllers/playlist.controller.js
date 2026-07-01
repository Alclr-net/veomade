import mongoose, { isValidObjectId } from "mongoose";
import { ApiErrors } from "../helpers/apiErrors.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import { asyncHandler } from "../helpers/asynchandlers.js";
import {
  playlistCreationService,
  getUserPlaylistService,
  getPlaylistService,
  addVideoToPlaylistService,
  videoRemovalPlaylistService,
  deletePlaylistService,
  updatePlaylistService,
} from "../services/playlist.service.js";

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  //TODO: create playlist
  console.log(name, description);
  if (!name && !description)
    throw new ApiErrors(
      400,
      {},
      "Name and Description must contain some characters"
    );
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request!");
  const createdPlaylist = await playlistCreationService(
    name,
    description,
    req.user._id
  );
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "User playlist created successfully",
        createdPlaylist
      )
    );
});

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  //TODO: get user playlists
  if (!isValidObjectId(userId))
    throw new ApiErrors(401, {}, "Unauthorized Request");
  const playlists = await getUserPlaylistService(userId);
  res
    .status(200)
    .json(
      new ApiResponse(200, "User playlist fetched successfully", playlists)
    );
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  console.log(playlistId);
  //TODO: get playlist by id
  if (!isValidObjectId(playlistId))
    throw new ApiErrors(400, {}, "Invalid Playlist Id");
  if (!req.user) throw new ApiErrors(401, {}, "Invalid request!");
  const playlist = await getPlaylistService(playlistId);
  res
    .status(200)
    .json(
      new ApiResponse(200, "Playlist data fetched successfully!", playlist)
    );
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  if (!isValidObjectId(playlistId) && isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid Playlist Id");
  if (!req.user) throw new ApiErrors(401, {}, "Invalid Request");
  const playlist = await addVideoToPlaylistService(playlistId, videoId);
  res
    .status(200)
    .json(new ApiResponse(200, "Video added successfully!", playlist));
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  // TODO: remove video from playlist
  console.log("first line is working");
  console.log(playlistId, videoId);
  if (!isValidObjectId(playlistId) && !isValidObjectId(videoId))
    throw new ApiErrors(400, {}, "Invalid Playlist Id");
  if (!req.user) throw new ApiErrors(401, {}, "Invalid Request");
  const playlist = await videoRemovalPlaylistService(playlistId, videoId);
  console.log("I think this ins't working");
  res
    .status(200)
    .json(new ApiResponse(200, "Removing playlist successfully!", playlist));
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  // TODO: delete playlist
  if (!isValidObjectId(playlistId))
    throw new ApiErrors(400, {}, "playlistId isn't Valid");
  if (!req.user) throw new ApiErrors(401, {}, "Invalid Request");
  const deleted = await deletePlaylistService(playlistId,req.user._id);
  return res
    .status(200)
    .json(new ApiResponse(200, "Playlist deleted successfully", deleted));
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;
  //TODO: update playlist
  if (!isValidObjectId(playlistId))
    throw new ApiErrors(400, {}, "playlistId isn't Valid");
  if (!req.user) throw new ApiErrors(401, {}, "Invalid Request");
  if (!(name || description))
    throw new ApiErrors(400, {}, "Nothing to Update!");
  const updatedData = await updatePlaylistService(
    playlistId,
    name,
    description,
    req.user._id
  );
  return res
    .status(200)
    .json(
      new ApiResponse(200, "User playlist updated successfully", updatedData)
    );
});

export {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
