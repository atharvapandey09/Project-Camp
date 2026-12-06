import jwt from "jsonwebtoken"
import User  from "../models/user.models.js"
import {ApiError} from "../utils/api-error.js"
import cookieParser from "cookie-parser"


export const verifyJWT = async (req, res, next) => {
    const token = req.cookies?.accessToken || req.get("authorization")?.split(" ")[1]
    if(!token) {
        throw new ApiError(401,"Unauthorized request!")
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET); // it is an object which has all the payload 
    const user = await User.findById(decodedToken?._id).select(
      "-password  -refreshToken -emailVerificationToken -emailVerificationTokenExpiry",
    );

    if(!user) {
        throw new ApiError(401,"Invalid Token")
    }

        req.user = user // we append the user info in req only
        next() // hop on to next middleware(if available) or controller



}