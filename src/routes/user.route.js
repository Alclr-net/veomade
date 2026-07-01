import {Router} from "express";
import {userRegister,userLogin,userLogout,refreshingTokens} from "../controllers/user.controller.js"
import { authenticateUser} from "../middlewares/verify.middleware.js"

const router = Router();
router.route("/register").post(userRegister)
router.route("/login").post(userLogin)
router.route("/logout").post( authenticateUser,userLogout)
router.route("/refresh").post(refreshingTokens)


export default router;
