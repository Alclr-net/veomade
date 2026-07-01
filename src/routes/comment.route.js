import { Router } from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import {
  getVideoComments,
  addComment,
  updateComment,
  deleteComment,
} from "../controllers/comment.controller.js";
const router = Router();
router.route("/:videoId").get(authenticateUser, getVideoComments);
router.route("/add/:videoId").post(authenticateUser, addComment);
router.route("/update/:videoId").post(authenticateUser, updateComment);
router.route("/delete/:videoId").delete(authenticateUser, deleteComment);
export default router;
