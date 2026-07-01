import { Router } from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import {
  toggleSubscription,
  getUserChannelSubscribers,
  getSubscribedChannels,
} from "../controllers/subscription.controller.js";
const router = Router();
router.route("/toggle/:channelId").post(authenticateUser, toggleSubscription);
router
  .route("/subs/:channelId")
  .get(authenticateUser, getUserChannelSubscribers);
router
  .route("/channels/:subscriberId")
  .get(authenticateUser, getSubscribedChannels);

export default router;
