import mongoose, { isValidObjectId } from "mongoose";
// import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const toggleSubscriptionService = async (channel, user) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  console.log(channel,user)
  try {
    const isExist = await Subscription.findOne(
      {
        subscriber: user,
        channels: channel,
      },
      null,
      { session }
    );
    if (isExist) {
      await Subscription.findOneAndDelete({ _id: isExist._id }, { session });
    } else {
      await Subscription.create(
        {
          subscriber: user,
          channels: channel,
        },
        { session }
      );
    }
    await session.commitTransaction();
    session.endSession();
    return isExist ? "Unsubscribed" : "Subscribed";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw new ApiErrors(500, "Retry again!", error);
  }
};
export const getUserChannelSubscribersService = async (channel, userId) => {
  try {
    console.log(channel, userId);
    const subscriberData = await Subscription.aggregate([
      { $match: { channels: new mongoose.Types.ObjectId(channel) } },
      {
        $lookup: {
          from: "users",
          localField: "subscriber",
          foreignField: "_id",
          as: "subscriberData",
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
        $lookup: {
          from: "subscriptions",
          localField: "subscriber",
          foreignField: "channels",
          as: "subscriberSubscribers",
        },
      },
      {
        $addFields: {
          isFollow: {
            $cond: {
              if: {
                $in: [
                  userId,
                  {
                    $map: {
                      input: "$subscriberSubscribers",
                      as: "ss",
                      in: "$$ss.subscriber",
                    },
                  },
                ],
              },
              then: true,
              else: false,
            },
          },
        },
      },
      {
        $project: {
          subscriberData: 1,
          isFollow: 1,
        },
      },
    ]);
    return subscriberData;
  } catch (error) {
    throw new ApiErrors(500, "Retry again!", error);
  }
};
export const getSubscribedChannelsService = async (subscriber, userId) => {
  console.log(subscriber,userId)
  try {
    const channelsData = await Subscription.aggregate([
      {
        $match: {
          subscriber: new mongoose.Types.ObjectId(subscriber),
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "channels",
          foreignField: "_id",
          as: "channelsData",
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
        $lookup: {
          from: "subscriptions",
          localField: "channels",
          foreignField: "channels",
          as: "channelSubscribers",
        },
      },
      {
        $addFields: {
          isFollow: {
            $cond: {
              if: {
                $in: [
                  userId,
                  {
                    $map: {
                      input: "$channelSubscribers.subscriber",
                      as: "ss",
                      in: "$$ss.subscriber",
                    },
                  },
                ],
              },
              then: true,
              else: false,
            },
          },
        },
      },
      {
        $project: {
          channelsData: 1,
          isFollow: 1,
        },
      },
    ]);
    return channelsData;
  } catch (error) {
    throw new ApiResponse(500, {}, "Retry Again!");
  }
};
