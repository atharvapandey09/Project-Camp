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
  resendEmailVerification,
  resetForgotPassword,
} from "../controllers/auth.controllers.js";
import {
  registerUserSchema,
  loginUserSchema,
  userForgotPasswordSchema,
  userChangeCurrentPasswordSchema,
  userResetForgotPasswordSchema,
} from "../validators/user.validators.js";
import { validate } from "../middlewares/validate.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

//secure routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router
  .route("/change-password")
  .post(
    verifyJWT,
    validate(userChangeCurrentPasswordSchema),
    changeCurrentPassword,
  );


// unsecure routes
router.route("/register").post(validate(registerUserSchema), registerUser);
router.route("/login").post(validate(loginUserSchema), login);
router.route("/verify-email/:verificationToken").get(verifyEmail); // path params
router.route("/refresh-token").post(refreshAccessToken);

router
  .route("/forgot-password")
  .post(validate(userForgotPasswordSchema), forgotPasswordRequest);

router
  .route("/reset-password/:unHashedToken")
  .post(validate(userResetForgotPasswordSchema), resetForgotPassword); // path param
  
router.route("/resend-email-verification").post(resendEmailVerification);

export default router;
