import { Router } from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import {
  toggleCommentLike,
  toggleTweetLike,
  toggleVideoLike,
  getLikedVideos,
} from "../controllers/like.controller.js";
const router = Router();
router.route("/video/:videoId").post(authenticateUser, toggleVideoLike);
router.route("/comment/:commentId").post(authenticateUser, toggleCommentLike);
router.route("/tweet/:tweetId").post(authenticateUser, toggleTweetLike);
router.route("/videos").get(authenticateUser, getLikedVideos);
export default router;
