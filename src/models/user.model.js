import mongoose, { Schema } from "mongoose";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
const userSchema = new Schema(
  {
    username: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },
    fullname: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
      default: "temp/avatar.png",
    },
    coverImage: {
      type: String,
      default: "temp/cover.png",
    },
    refreshToken: {
      type: String,
    },
    watchHistory: [{
      type: Schema.Types.ObjectId,
      ref: "Video",
    }],
  },
  {
    timestamps: true,
  }
);
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  this.password = await argon2.hash(this.password);
  next();
});
userSchema.methods.isPasswordCorrect = async function (password) {
  return await argon2.verify(this.password, password);
};
userSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      id: this._id,
      username: this.username,
      email: this.email,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_TIME,
    }
  );
};
userSchema.methods.generateRefreshToken = async function () {
  return jwt.sign(
    {
      id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_TIME,
    }
  );
};

export const User = mongoose.model("User", userSchema);
