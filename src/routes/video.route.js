import { Router } from "express";
import {
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
} from "../controllers/video.controller.js";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import { avatarUploads } from "../middlewares/multer.middleware.js";
const router = Router();
router.route("/:videoId").get(getVideoById);
router
  .route("/update/:videoId")
  .post(authenticateUser, avatarUploads.single("thumbnail"), updateVideo);
router.route("/delete/:videoId").delete(authenticateUser, deleteVideo);
router.route("/toggle/:videoId").post(authenticateUser, togglePublishStatus);
export default router;
