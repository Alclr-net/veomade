import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";
import { ApiErrors } from "../helpers/apiErrors.js";
export const searchUserByEmailAndUsername = async (email, username) => {
  try {
    const userExist = User.findOne({
      $or: [{ email }, { username }],
    });
    if (!userExist) {
      return null;
    }
    return userExist;
  } catch (error) {
    console.error(error);
  }
};
export const insertUserData = async ({
  username,
  fullname,
  email,
  password,
}) => {
  try {
    const data = await User.insertOne({
      username: username,
      fullname: fullname,
      email: email,
      password: password,
    });
    return data;
  } catch (error) {
    console.log(error);
  }
};
export const getUserById = async (id) => {
  try {
    const user = await User.findById(id);
    console.log("get user by id", user);
    return user;
  } catch (error) {
    console.log(error);
  }
};
export const g0enerateAccessAndRefreshToken = async (userID) => {
  try {
    const user = await User.findById(userID);
    console.log("generate", user);
    const accessToken = await user.generateAccessToken();
    console.log("access", accessToken);
    const refreshToken = await user.generateRefreshToken();
    console.log("refresh", refreshToken);
    user.refreshToken = refreshToken;
    user.save({ validateBeforeSave: false });
    console.log("updated user", user);
    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiErrors(500, "Retry again!", error);
  }
};
export const clearUserSession = async (id) => {
  const user = await User.findByIdAndUpdate(
    id,
    { $unset: { refreshToken: "" } },
    { new: true }
  );
  console.log("clear user session", user);
  return user;
};
export const userChannelQuery = async (username, id) => {
  console.log(username,id)
  try {
    const channelDetails = await User.aggregate([
      {
        $match: {
          username: username.toLowerCase(),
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
        $lookup: {
          from: "subscriptions",
          localField: "_id",
          foreignField: "subscriber",
          as: "subscribed_channels",
        },
      },
      {
        $addFields: {
          subscriberCount: {
            $size: "$subscribers",
          },
          subscribedChannelCount: {
            $size: "$subscribed_channels",
          },
          is_follow: {
            $cond: {
              if: {
                $in: [
                  id,
                  "$subscribers.subscriber",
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
          fullname: 1,
          username: 1,
          avatar: 1,
          coverImage: 1,
          email: 1,
          subscriberCount: 1,
          subscribedChannelCount: 1,
          is_follow: 1,
        },
      },
    ]);
    console.log(channelDetails)
    return channelDetails;
  } catch (error) {
    throw new ApiErrors(500, "Retry again!", error);
  }
};
export const watchHistoryQuery = async (id) => {
  const history = await User.aggregate([
    {
      $match: {
        _id: id,
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullname: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
                {
                  $addFields: {
                    owner: {
                      $first: "$owner",
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ]);
  return history;
};
