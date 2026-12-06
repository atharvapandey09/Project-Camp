import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new Schema(
  {
    avatar: {
      type: {
        url: String, // URL of the avatar image
        localPath: String, // Local path of the avatar image
      },
      default: {
        url: `https://placehold.co/600x400`, // Default avatar image URL
        localPath: "",
      },
    },
    username: {
      type: String,
      required: true,
      unique: true, // Ensure that the username is unique
      lowercase: true, // Convert the username to lowercase before saving
      trim: true, // Remove whitespace from both ends of the username
      index: true, // Create an index on the username field for faster queries
    },
    email: {
      type: String,
      required: true,
      unique: true, // Ensure that the email is unique
      lowercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"], // Custom error message if password is not provided
    },
    isEmailVerified: {
      type: Boolean,
      default: false, // Default value for email verification status
    },
    refreshToken: {
      type: String,
    },
    forgotPasswordToken: {
      type: String,
    },
    forgotPasswordTokenExpiry: {
      type: Date,
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationTokenExpiry: {
      type: Date,
    },
  }, // first argument is the schema definition, second argument is the options object
  {
    timestamps: true, // Automatically add createdAt and updatedAt fields to the schema
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return  // If the password is not modified, skip hashing and proceed to the next middleware
  }
  this.password = await bcrypt.hash(this.password, 10); // Hash the password with a salt round of 10
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password); // Compare the provided password with the hashed password stored in DB and return true if they match, false otherwise
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN },
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this.id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN },
  );
};



// for verifying the user and for forgot password, we will create a temporary token that will be sent to the user's email, 
// and the user will use that token to verify their email or reset their password.
//  The token will expire after a certain period of time.

userSchema.methods.generateTemporaryToken = function () {
  const unHashedToken = crypto.randomBytes(20).toString("hex"); // Generate a random token with 20 bytes of random data and convert it to a hexadecimal string
  const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex"); // Hash the token using SHA-256 algorithm and convert it to a hexadecimal string

  const tokenExpiry = Date.now() + 10 * 60 * 1000; // Set the token expiry time to 10 minutes from now

  return { unHashedToken, hashedToken, tokenExpiry }; // Return the unhashed token, hashed token, and token expiry time in an object

}

const User = mongoose.model("User", userSchema); // in mongodb User is the name of the collection, and userSchema is the schema for the collection
// User automatically creates a collection named "users" in the database, because mongoose pluralizes the model name.

export default User;
