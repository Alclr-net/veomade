import { isValidObjectId } from "mongoose";
import { ApiErrors } from "../helpers/apiErrors.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import { asyncHandler } from "../helpers/asynchandlers.js";
import {
  toggleSubscriptionService,
  getUserChannelSubscribersService,
  getSubscribedChannelsService,
} from "../services/subscription.service.js";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  // TODO: toggle subscription
  if (!isValidObjectId(channelId))
    throw new ApiErrors(400, {}, "Invalid channelId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const subscription = await toggleSubscriptionService(channelId, req.user._id);
  return res.status(200).json(
    new ApiResponse(200, "Subscription toggle successfully", {
      subscriptionStatus: subscription,
    })
  );
});

// // controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (!isValidObjectId(channelId))
    throw new ApiErrors(400, {}, "Invalid channelId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const subscribers = await getUserChannelSubscribersService(
    channelId,
    req.user._id
  );
  return res
    .status(200)
    .json(
      new ApiResponse(200, "subscribers fetched successfully", subscribers)
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;
  if (!isValidObjectId(subscriberId))
    throw new ApiErrors(400, {}, "Invalid subscriberId");
  if (!req.user) throw new ApiErrors(401, {}, "Unauthorized Request");
  const channels = await getSubscribedChannelsService(
    subscriberId,
    req.user._id
  );
  res
    .status(200)
    .json(new ApiResponse(200, "Channel fetched Successfully", channels));
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
