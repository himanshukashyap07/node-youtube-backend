import mongoose, { isValidObjectId } from "mongoose"
import Comment from "../models/comment.model.js"
import {apiError} from "../utils/apiError.js"
import {apiResponse} from "../utils/apiResponseHandler.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import Video from "../models/video.model.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    if(isValidObjectId(videoId)){
        throw apiError(400,"videoId is not valid")
    }
    const {page = 1, limit = 10} = req.query
    const allComment = await Comment.aggregate([
        {
            $match:{
                video:new mongoose.Types.ObjectId(videoId)
            }
        }
    ])
    if (!allComment) {
        throw new apiError(400,"comments not found")
    }
    return res
    .status(200)
    .json(200,allComment,"comments fetched successfully")

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    const {videoId} = req.params;
    const {comment} = req.body;
    const user = req.user;
    const video = await Video.findById(videoId);
    if (!video) {
        throw new apiError(404,"video not found")
    }
    const newComment  = await Comment.create({
        content:comment,
        video:video._id,
        owner:user._id
    });

    if (!newComment) {
        throw new apiError(400,"comment is not saved")
    }

    return res
    .status(200)
    .json(new apiResponse(200,newComment,"comment added successfully"))
    
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
    const {commentId} = req.params;
    const comment = req.body;
    const updatedComment = await Comment.findByIdAndUpdate(commentId,{
        $set:{
            content:comment
        }
    },{new:true})
    if (!updatedComment) {
        throw new apiError(400,"comment is not updated");
    }
    return res
    .status(200)
    .json(new apiResponse(200,updateComment,"comment update successfully"))
})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const {commentId} = req.params;
    const deleteComment = await Comment.findByIdAndDelete(commentId)
    if (!deleteComment) {
        throw new apiError(400,"comment is not delete")
    }
    return res
    .status(200)
    .json(200,{},"comment delete successfully")
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }