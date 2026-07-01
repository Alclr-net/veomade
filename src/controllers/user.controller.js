import { asyncHandler } from "../helpers/asynchandlers.js";
import {
  userSchemaValidation,
  passwordSchema,
  updateUserSchema,
} from "../validators/auth.validator.js";
import {
  searchUserByEmailAndUsername,
  insertUserData,
  generateAccessAndRefreshToken,
  clearUserSession,
  getUserById,
  userChannelQuery,
  watchHistoryQuery,
} from "../services/auth.service.js";
import { cloudinaryUploads } from "../helpers/cloudinary.js";
import { ApiResponse } from "../helpers/apiResponses.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import jwt from "jsonwebtoken";
export const userRegister = asyncHandler(async (req, res) => {
  const data = req.body;
  console.log("regiter data", data);
  try {
    const parsedData = userSchemaValidation.safeParse(data);
    console.log(parsedData);
    if (!parsedData.success) {
      const zodError = parsedData.error.issues[0].message;
      console.log(zodError);
      return res.redirect("/register");
    }
    //check if user exist or not
    const isEmailExist = await searchUserByEmailAndUsername(
      parsedData.data.email,
      parsedData.data.username
    );
    if (isEmailExist) {
      res.redirect("/login");
    }
    // store user data to database
    const userData = await insertUserData({
      username: parsedData.data.username,
      fullname: parsedData.data.fullname,
      email: parsedData.data.email,
      password: parsedData.data.password,
    });

    const { password, ...safeData } = userData._doc;
    return res
      .status(200)
      .json(new ApiResponse(200, "User register successfully.", safeData));
  } catch (error) {
    console.error(error);
  }
});
export const userLogin = asyncHandler(async (req, res) => {
  //get data from frontend
  const data = req.body;
  try {
    //validate
    const parsedData = userSchemaValidation.safeParse(data);
    if (!parsedData.success) {
      const zodError = parsedData.error.issues[0].message;

      return res
        .status(400)
        .json(new ApiResponse(400, zodError, "Invalid credentials"));
    }
    // check user exist or not
    const { email, username, password } = parsedData.data;
    const user = await searchUserByEmailAndUsername(email, username);
    //check password
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.status(400).json(new ApiResponse(400, "Invalid credentials"));
    }
    //refresh token and access token generate and set refresh token to data base
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
      user._id
    );
    console.log(accessToken, refreshToken);
    const options = {
      httpOnly: true,
      secure: true,
    };
    // send token as cookie
    return res
      .status(200)
      .cookie("accessToken", accessToken, {
        ...options,
        maxAge: 15 * 60 * 1000,
      })
      .cookie("refreshToken", refreshToken, {
        ...options,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json(new ApiResponse(200, "User login successfully", user));
  } catch (error) {
    return res
      .status(500)
      .json(new ApiResponse(500, "Retry again!", error.message));
  }
});
export const userLogout = asyncHandler(async (req, res) => {
  console.log("logout", req.user);
  const user = await clearUserSession(req.user._id);
  if (!user) {
    return res.status(400).json(new ApiResponse(400, "User not found"));
  }

  return res
    .status(200)
    .clearCookie("accessToken")
    .clearCookie("refreshToken")
    .json(new ApiResponse(200, {}, "User logout successfully"));
});
export const refreshingTokens = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.accessToken;
  if (!incomingRefreshToken) {
    return res.status(404).json(new ApiErrors(404, {}, "login Again"));
  }
  const decodedToken = jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
  );
  const user = await getUserById(decodedToken?.id);
  if (!user) {
    return res.status(404).json(new ApiErrors(404, {}, "Register again"));
  }
  if (user.refreshToken !== incomingRefreshToken) {
    return res
      .status(401)
      .json(new ApiErrors(401, {}, "Refresh token is expired or used"));
  }
  const options = {
    httpOnly: true,
    secure: true,
  };
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user.id
  );

  return res
    .status(200)
    .cookie(accessToken, accessToken, {
      ...options,
      maxAge: 15 * 60 * 1000,
    })
    .cookie(refreshToken, refreshToken, {
      ...options,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(
      new ApiResponse(
        200,
        { user, accessToken, refreshToken },
        "Token generated successfully."
      )
    );
});

export const changeCurrentPassword = asyncHandler(async (req, res) => {
  console.log(req.user);
  const data = req.body;
  if (!data) {
    throw new ApiErrors(404, {}, "Invalid request");
  }
  const parsedData = passwordSchema.safeParse(data);
  if (!parsedData.success) {
    const zodError = parsedData.error.issues[0].message;
    throw new ApiErrors(400, {}, zodError);
  }
  const user = await searchUserByEmailAndUsername(
    req.user.email,
    req.user.username
  );
  const isPasswordValid = user.isPasswordCorrect(
    parsedData.data.currentPassword
  );
  if (!isPasswordValid) {
    throw new ApiErrors(404, {}, "Invalid user Password");
  }
  user.password = parsedData.data.newPassword;
  await user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "User password updated successfully."));
});
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(200, req.user, "User fetched Successfully.");
});
export const updateAccountDetails = asyncHandler(async (req, res) => {
  const data = req.body;
  console.log(data);
  if (!data) {
    throw new ApiErrors(404, {}, "Invalid request");
  }
  const parsedData = updateUserSchema.safeParse(data);
  console.log(parsedData);
  if (!parsedData.success) {
    const zodError = parsedData.error.issues[0].message;
    throw new ApiErrors(400, {}, zodError);
  }
  const user = await getUserById(req.user._id);
  if (!user) {
    throw new ApiErrors(400, {}, "Invalid request");
  }
  user.fullname = parsedData.data.fullname;
  user.username = parsedData.data.username;
  user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, user, "User data updated successfully."));
});
export const updateUserAvatar = asyncHandler(async (req, res) => {
  const avatar = req.file ? `public/temp/${req.file.filename}` : undefined;
  if (!avatar) {
    throw new ApiErrors(500, {}, "Internal Server Error");
  }
  const user = await getUserById(req.user.id);
  const cloudUploads = await cloudinaryUploads(avatar);
  user.avatar = avatar;
  user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, "successFully uploaded image", cloudUploads));
});
export const updateUserCoverImage = asyncHandler(async (req, res) => {
  const coverImage = req.file ? `public/temp/${req.file.filename}` : undefined;
  if (!coverImage) {
    throw new ApiErrors(500, {}, "Internal Server Error");
  }
  const user = await getUserById(req.user._id);
  const cloudUploads = await cloudinaryUploads(coverImage);
  console.log("cloud_data", cloudUploads);
  user.coverImage = coverImage;
  user.save({ validateBeforeSave: false });

  return res
    .status(200)
    .json(new ApiResponse(200, "successFully uploaded image", cloudUploads));
});
export const getUserProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;
  console.log(username,"username")
  if (!username?.trim()) {
    throw new ApiErrors(400, {}, "Username invalid try Again!");
  }
  const [channel] = await userChannelQuery(username, req.user._id);
 
  if (!channel) {
    throw new ApiErrors(500, {}, "Please try Again!");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "channel fetched successfully", channel));
});
export const getWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  
  if (!userId) {
    throw new ApiErrors(400, {}, "UnAuthorized token");
  }
  const history = await watchHistoryQuery(userId);
  if (!history) {
    throw new ApiErrors(500, {}, "Please try Again!");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "Watch history fetched successfully", history));
});
