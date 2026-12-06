import { Router } from "express";
import {
  registerUser,
  login,
  logoutUser,
  getCurrentUser,
  verifyEmail,
  changeCurrentPassword,
  refreshAccessToken,
  forgotPasswordRequest,
  resendEmailVerification
} from "../controllers/auth.controllers.js";
import {
  registerUserSchema,
  loginUserSchema,
} from "../validators/user.validators.js";
import { validate } from "../middlewares/validate.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(validate(registerUserSchema), registerUser);
router.route("/login").post(validate(loginUserSchema), login);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/verify-email").get(verifyEmail );
// /verify-email/:verificationToken?
router.route("/change-password").post(verifyJWT, changeCurrentPassword)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/forgot-password").post(forgotPasswordRequest)
router.route("/forgot-password").post(forgotPasswordRequest)
router.route("/resend-email-verification").post(resendEmailVerification)


export default router;
