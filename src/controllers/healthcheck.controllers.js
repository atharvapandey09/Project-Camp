import {ApiResponse} from "../utils/api-response.js"
import {ApiError} from "../utils/api-error.js"

const healthCheck = (req, res) => {
    try {
        res.status(200).json(new ApiResponse(200, {message: "Health optimal!"}, "Health optimal!"))
    }
    catch (error) {
        res.status(500).json(new ApiError(500, "Internal Server Error", error.message))   
    }
}



export { healthCheck }