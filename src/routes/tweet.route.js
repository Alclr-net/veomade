import {Router} from "express";
import { authenticateUser } from "../middlewares/verify.middleware.js";
import { createTweet,deleteTweet,getUserTweets, updateTweet } from "../controllers/tweet.controller.js";
const router  =  Router()
router.route("/create").post(authenticateUser,createTweet)
router.route("/all").get(authenticateUser,getUserTweets)
router.route("/update").post(authenticateUser,updateTweet)
router.route("/delete").delete(authenticateUser,deleteTweet)
export default router;