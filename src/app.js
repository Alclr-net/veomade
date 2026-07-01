import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config";
import cors from "cors";
const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.static("public"));
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(express.json());
app.use(cookieParser(process.env.SECRET));
import userRouter from "./routes/user.route.js";
import profileRouter from "./routes/profile.route.js";
import videoRouter from "./routes/video.route.js";
import subscriptionRouter from "./routes/subscription.route.js";
import playlistRouter from "./routes/playlist.route.js";
import dashboardRouter from "./routes/dashboard.route.js";
import commentsRouter from "./routes/comment.route.js";
import likesRouter from "./routes/like.route.js";
import tweetRouter from "./routes/tweet.route.js";
import healthRouter from "./routes/health.route.js";
app.use("/api/user", userRouter);
app.use("/api/user/profile", profileRouter);
app.use("/api/videos", videoRouter);
app.use("/api/subscription", subscriptionRouter);
app.use("/api/playlist", playlistRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/video/comments", commentsRouter);
app.use("/api/user/likes", likesRouter);
app.use("/api/user/tweet", tweetRouter);
app.use("/api/server", healthRouter);
export { app };
