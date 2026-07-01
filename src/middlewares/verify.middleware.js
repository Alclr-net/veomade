import jwt from "jsonwebtoken";
import { getUserById } from "../services/auth.service.js";
import { ApiErrors } from "../helpers/apiErrors.js";
import "dotenv/config";
export const authenticateUser = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.headers["authorization"]?.split(" ")[1] ||
      req.body?.accessToken;
    if (!token) {
      return res.status(401).json(new ApiErrors(401, "Token_expired"));
    }
    const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
    console.log("decoded", decodedToken);
    const user = await getUserById(decodedToken.id);
    console.log("user", user);
    if (!user) {
      throw new ApiErrors(401, "Invalid Access Token");
    }
    req.user = user;
    next();
  } catch (error) {
    throw new ApiErrors(404, "Invalid authentication token");
  }
};
