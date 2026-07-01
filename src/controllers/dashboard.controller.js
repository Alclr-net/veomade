import { asyncHandler } from "../helpers/asynchandlers.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import { dashBoardStatsService, dashBoardVideoService } from "../services/dashboard.service.js";
const getChannelStats = asyncHandler(async (req, res) => {
  // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
  if (!req.user._id) throw new ApiErrors(401, {}, "Unauthorized Request");
  const userStats = await dashBoardStatsService(req.user._id);
  return res
    .status(200)
    .json(
      new ApiResponse(200, "Dashboard data fetched Successfully.", userStats)
    );
});

const getChannelVideos = asyncHandler(async (req, res) => {
  // TODO: Get all the videos uploaded by the channel
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const videos = await dashBoardVideoService(req.user._id);
  res
    .status(200)
    .json(new ApiResponse(200, "User videos fetched successfully", videos));
});

export { getChannelStats, getChannelVideos };
