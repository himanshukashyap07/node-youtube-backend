
import { apiError } from "../utils/apiErrorHandler.js"
import { apiResponse } from "../utils/apiResponseHandler.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const healthcheck = asyncHandler(async (req, res) => {
    //TODO: build a healthcheck response that simply returns the OK status as json with a message
    const offline = window.onoffline()
    if (offline) {
        throw new apiError(404,"network is not connected")
    }
    res.status(200).json(new apiResponse(200,{},"status is good"))
})

export {
    healthcheck 
    }
    