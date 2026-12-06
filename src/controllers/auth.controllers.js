import User from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import {
  sendEmail,
  emailVerificationtemplate,
  passwordResetTemplate,
} from "../utils/mail.js";
import crypto from "crypto";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import { use } from "react";

const getAccessandRefreshTokens = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found", []);
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({
    validateBeforeSave: false, // Skip validation when saving the user document
  });
  return { accessToken, refreshToken };
};

const registerUser = async (req, res) => {
  const { email, password, username } = req.body;

  const existingUser = await User.findOne({
    $or: [{ username: username }, { email: email }],
  });

  // check if user already exists
  if (existingUser) {
    throw new ApiError(400, "User already exists", []);
  }

  const user = await User.create({
    email,
    password,
    username,
    isEmailVerified: false,
  });

  const { hashedToken, unHashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user.email,
    subject: "Verify your email",
    mailgenContent: emailVerificationtemplate(
      user.username,
      // generating dynamic link
      `${req.protocol}://${req.host}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry",
  );

  if (!createdUser)
    throw new ApiError(500, "Something went wrong while registering the user!");

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: createdUser },
        "User registered succesfully and verification email is sent on your email",
      ),
    );
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required!");
  }
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(400, "User doesn't exist");
  }

  const isValidUser = await user.comparePassword(password);
  if (!isValidUser) {
    throw new ApiError(400, "Invalid credentials! ");
  }

  const { accessToken, refreshToken } = await getAccessandRefreshTokens(
    user._id,
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password  -refreshToken -emailVerificationToken -emailVerificationTokenExpiry",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
        },

        "User logged in successfully!",
      ),
    );
};

const logoutUser = async (req, res) => {
  const filter = { _id: req.user?._id };
  const update = { refreshToken: null };
  await User.findOneAndUpdate(filter, update);

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out successfully!"));
};

const getCurrentUser = async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
};

const verifyEmail = async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new ApiError(400, "Email verification token is missing");
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex"); // Hash the token using SHA-256 algorithm and convert it to a hexadecimal string

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationTokenExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, "Token is expired or invalid");
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpiry = undefined;
  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        isEmailVerified: true,
      },
      "Email is verified",
    ),
  );
};

const resendEmailVerification = async (req, res) => {
  const user = await User.findOne(req.user?._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  if (user.isEmailVerified) {
    throw new ApiError("409", "Email already verified");
  }

  const { unHashedToken, hashedToken, tokenExpiry } = generateTemporaryToken();
  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user.email,
    subject: "Re-verify your email",
    mailgenContent: emailVerificationtemplate(
      user.username,
      `${req.protocol}://${req.host}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Mail has been sent to your mailid"));
};

const refreshAccessToken = async (req, res) => {
  const incToken = req.cookies?.refreshToken || req.body.refreshToken;
  if (!incToken) {
    throw new ApiError(401, "Unauthorized access");
  }

  const decodedToken = jwt.verify(incToken, process.env.REFRESH_TOKEN_SECRET);

  const user = await User.findOne(decodedToken?._id);
  if (!user) {
    throw new ApiError(401, "Invalid token");
  }
  if (incToken !== user?.refreshToken) {
    throw new ApiError(401, "refresh token is expired");
  }

  const { accessToken, refreshToken } = getAccessandRefreshTokens(user._id);

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, {}, "Access token refreshed"));
};

const changeCurrentPassword = async (req, res) => {
  // we will secure this endpoint with our auth mW
  // we will get the user._id from the payload
  // then we will check if this user exists in our DB or not
  // user will send currPass and newPass as req.body
  // firstly we have to validate the currPass with the pass in our DB
  // if both matches

  const user = await User.findOne(req.user?._id);
  const { oldPassword, newPassword } = req.body;

  if (!user.comparePassword(oldPassword)) {
    throw new ApiError(400, "Incorrect Password");
  }

  user.password = newPassword;
  await user.save({validateBeforeSave:false}); // pre hook will run here and will detect that password is changed
  // hence will hash this newPass and store it in DB

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
};

const forgotPasswordRequest = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email: email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const { hashedToken, unHashedToken, tokenExpiry } =
    user.generateTemporaryToken();
  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordTokenExpiry = tokenExpiry;
  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user.email,
    subject: "Forgot Password",
    mailgenContent: passwordResetTemplate(
      user.username,
      `${req.protocol}://${req.host}/api/v1/users/forgot-password/${unHashedToken}`,
    ),
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email sent to reset your password"));
};

const resetForgotPassword = async (req, res) => {
  const { unHashedToken } = req.params;
  const { newPassword } = req.body;

  if (!unHashedToken) {
    throw new ApiError(400, "Provide verification token");
  }
  const hashedToken = crypto
    .createHash("sha256")
    .update(unHashedToken)
    .digest("hex"); // Hash the token using SHA-256 algorithm and convert it to a hexadecimal string

  const user = await User.findOne(
    { forgotPasswordToken: hashedToken },
    { forgotPasswordTokenExpiry: { $gt: Date.now() } },
  );

  if (!user) {
    throw new ApiError(401, "Invalid verification token");
  }

  user.forgotPasswordTokenExpiry = undefined;
  user.forgotPasswordToken = undefined;

  user.password = newPassword;

  await user.save({validateBeforeSave:false});

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
};

export {
  registerUser,
  login,
  logoutUser,
  getCurrentUser,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changeCurrentPassword
};
