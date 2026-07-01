import { Router } from "express";
import {
  getChannelStats,
  getChannelVideos,
} from "../controllers/dashboard.controller.js";
import { authenticateUser } from "../middlewares/verify.middleware.js";
const router = Router();
router.route("/stats").get(authenticateUser, getChannelStats);
router.route("/videos").get(authenticateUser, getChannelVideos);
export default router;
