import mongoose, { isValidObjectId } from "mongoose"
import Tweet from "../models/tweet.model.js"
import User from "../models/user.model.js"
import {apiError} from "../utils/apiError.js"
import {apiResponse} from "../utils/apiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const {content} = req.body;
    const user = req.user;
    const tweet = await Tweet.create({
        owner:user._id,
        content
    })
    if (!tweet) {
        throw new apiError(400,"tweet not created")
    }
    return res
    .status(200)
    .json(new apiResponse(200,tweet,"tweet created successfully"))
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const user = req.user;
    const tweets = await Tweet.find({
        owner:user._id
    })
    if (!tweets) {
        throw new apiError(400,"tweet not found")
    }
    
    return res
    .status(200)
    .json(new apiResponse(200,tweets,"tweet fetched successfully"))
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    const {content} =  req.body;
    const userId = req.user._id
    const tweet = await Tweet.findOneAndUpdate({
        owner:userId
    },{
        $set:{content:content}
    },{
        new :true
    })
    if (!tweet) {
        throw new apiError(40,"tweet not found")
    }
    
    return res
    .status(200)
    .json(new apiResponse(200,tweet,"tweet updated successfully"))
})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const userId = req.user._id
    const tweet = await findoneAndDelete({owner:userId})
    if (!tweet) {
        throw new apiError(40,"tweet not deleted")
    }
    
    return res
    .status(200)
    .json(new apiResponse(200,{},"tweet deleted successfully"))
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}