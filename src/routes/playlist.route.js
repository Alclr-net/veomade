import { Router } from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
} from "../controllers/playlist.controller.js";

const router = Router();
router.route("/create").post(authenticateUser, createPlaylist);
router.route("/userPlaylists/:userId").get(authenticateUser, getUserPlaylists);
router.route("/:playlistId").get(authenticateUser, getPlaylistById);
router
  .route("/add/:playlistId/:videoId")
  .post(authenticateUser, addVideoToPlaylist);
router
  .route("/remove/:playlistId/:videoId")
  .post(authenticateUser, removeVideoFromPlaylist);
router.route("/delete/:playlistId").delete(authenticateUser, deletePlaylist);
router.route("/update/:playlistId").post(authenticateUser, updatePlaylist);
export default router;
