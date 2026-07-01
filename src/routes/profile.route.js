import { Router } from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import {
  changeCurrentPassword,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserProfile,
  getWatchHistory,
} from "../controllers/user.controller.js";
import {
  getAllVideos,
  publishAVideo,
} from "../controllers/video.controller.js";
import {
  avatarUploads,
  videoUploads,
} from "../middlewares/multer.middleware.js";
const router = Router();
router.route("/updatePassword").post(authenticateUser, changeCurrentPassword);
router.route("/updateDetails").patch(authenticateUser, updateAccountDetails);
router
  .route("/setAvatar")
  .post(avatarUploads.single("avatar"), authenticateUser, updateUserAvatar);
router
  .route("/setCoverImage")
  .post(
    avatarUploads.single("coverImage"),
    authenticateUser,
    updateUserCoverImage
  );
router.route("/channel/:username").get(authenticateUser, getUserProfile);
router.route("/history").get(authenticateUser, getWatchHistory);
router.route("/searchvideos").get(authenticateUser, getAllVideos);
router
  .route("/upload-video")
  .post(videoUploads.single("video"), authenticateUser, publishAVideo);

export default router;
