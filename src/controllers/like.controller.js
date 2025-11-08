import mongoose, {isValidObjectId} from "mongoose"
import Like from "../models/like.model.js"
import {apiError} from "../utils/apiError.js"
import {apiResponse} from "../utils/apiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    const user = req.user;
    if (!user) {
        throw new apiError(400,"unautharized request user is not logged in");
    }
    //TODO: toggle like on video
    const like = await Like.findOne({
        video:videoId,
        likedBy:user._id
    })
    if (!like) {
        const createLike = await Like.create({
            likedBy:user._id,
            video:videoId
        },{new:true})
        if (!createLike) {
            throw new apiError(400,"Like is not successful because of the internet or something else")
        }
        throw res
        .status(200)
        .json(new apiResponse(200,createLike,"like created successfully"))
    }
    const likeDeleted = await Like.findByIdAndUpdate(like._id,{
        $unset:{
            video:1,
        }
    })
    throw res
        .status(200)
        .json(new apiResponse(200,likeDeleted,"like created successfully"))
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment
    const user = req.user;
    if (!user) {
        throw new apiError(400,"unautharized request user is not logged in");
    }
   const commentLike = await Like.findOne({
    comment:commentId,
    likedBy:user._id
   })
   if (!commentLike) {
        const createCommentLike = await Like.create({
            likedBy:user._id,
            comment:commentId
        },{new:true})
        if (!createCommentLike) {
            throw new apiError(400,"Like is not successful because of the internet or something else")
        }
        throw res
        .status(200)
        .json(new apiResponse(200,createCommentLike,"commentlike created successfully"))
   }
   const commentLikeDeleted = await Like.findByIdAndUpdate(commentLike._id,{
        $unset:{
            comment:1,
        }
    })
    throw res
        .status(200)
        .json(new apiResponse(200,commentLikeDeleted,"like created successfully"))

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
    const user = req.user;
    if (!user) {
        throw new apiError(400,"unautharized request user is not logged in");
    }
   const tweetLike = await Like.findOne({
    tweet:tweetId,
    likedBy:user._id
   })
   if (!tweetLike) {
        const createtweetLike = await Like.create({
            likedBy:user._id,
            tweet:tweetId
        },{new:true})
        if (!createtweetLike) {
            throw new apiError(400,"tweet is not successful because of the internet or something else")
        }
        throw res
        .status(200)
        .json(new apiResponse(200,createtweetLike,"like created successfully"))
   }
   const tweetLikeDeleted = await Like.findByIdAndUpdate(tweetLike._id,{
        $unset:{
            tweet:1,
        }
    })
    throw res
        .status(200)
        .json(new apiResponse(200,tweetLikeDeleted,"like created successfully"))
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
    const user = req.user;
    const like = await Like.aggregate([
        {
            $match:{
                likedBy:mongoose.Types.ObjectId(user._id)
            }
        },
        {
            $project:{
                video:1
            }
        }
    ])
    if (!like) {
        throw new apiError(404,"video not found or any error occure to found video")
    }

    throw res
    .status(200)
    .json(new apiResponse(200,like[0],"liked video get successfully"))
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}