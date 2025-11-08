import mongoose, {isValidObjectId} from "mongoose"
import Video from "../models/video.model.js"
import User from "../models/user.model.js"

import {asyncHandler} from "../utils/asyncHandler.js"
import {deleteFromCloudniary, uploadOnCloudinary} from "../utils/cloudineryFileUpload.js"
import { apiError } from "../utils/apiErrorHandler.js"
import { apiResponse } from "../utils/apiResponseHandler.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination

})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get video, upload to cloudinary, create video
    //algo
    //check user is verify or not
    //get video and thumbnail using mulleter and save on local path
    //send video and thumbnail into cloud and delete from local storage
    //send response to frontend
    const user = req?.user;
    if (!user) {
        throw new apiError(400,"user in unauthorized")
    }
    console.log(req.files)
    const videoLocalPath = req.files?.videoFile[0]?.path
    
    const thumbnailLocalPath = req.files?.thumbnail[0]?.path
    console.log(videoLocalPath,thumbnailLocalPath);
    if (!videoLocalPath) {
        throw new apiError(404,"video is required Field")
    }
    if (!thumbnailLocalPath) {
        throw new apiError(404,"thumbnail is required Field")
    }
    
    const videoCloudinary = await uploadOnCloudinary(videoLocalPath)
    const thumbnailCloudinary = await uploadOnCloudinary(thumbnailLocalPath)
    // console.log(videoCloudinary);
    
    if (!videoCloudinary) {
        throw new apiError(500,"video is not upload on the couldinary")
    }
    if (!thumbnailCloudinary) {
        throw new apiError(500,"thumbnail is not upload on the couldinary")
    }
    const newVideo = await Video.create({
        videoFile:videoCloudinary.url,
        thumbnail:thumbnailCloudinary.url,
        title,
        description,
        duration:videoCloudinary.duration,//todo get duration from cloudinary url
        owner:user._id
    })
    if (!newVideo) {
        throw apiError(500,"video is not save on the cloud")
    }

    return res
    .status(200)
    .json(new apiResponse(200,newVideo,"video and tumbnail saved successfully"))
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id
    const video = await Video.findById(videoId);
    if (!video) {
        throw new apiError(400,"Video not found")
    }
    return res
    .status(200)
    .json(new apiResponse(200,video,"video fatch successfully"))
})

const updateVideoDetails = asyncHandler(async (req, res) => {
    //TODO: update video details like title, description, thumbnail
    const { videoId } = req.params
    const { title, description } = req.body
    const video = await Video.findByIdAndUpdate(videoId, {
        $set:{
            title,
            description
        }
    }, { new: true })
    if (!video) {
        throw new apiError(400, "Video not found")
    }
    return res
    .status(200)
    .json(new apiResponse(200, video, "Video updated successfully"))
})
const updateVideoThumbnail = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    //get thumbnail from user
    const thumbnailLocalPath = req.file?.thumbnail[0]?.path;
    if (!thumbnailLocalPath) {
        throw new apiError(404, "thumbnail is required Field");
    }
    // uploadoncloudinary
    const thumbnailCloudinary = await uploadOnCloudinary(thumbnailLocalPath);
    if (!thumbnailCloudinary) {
        throw new apiError(500,"thumbnail is not updated")
    }
    // delete old thumbnail
    const video = await Video.findById(videoId)
    const deleteVideo = await deleteFromCloudniary(video.thumbnail)
     if (!deleteVideo) {
        throw new apiError(501,"thumbnail is not deleted from cloud")
    }
    // save new thumbnail
    const thumbnail = await Video.findByIdAndUpdate(videoId,{
        $set:{thumbnail:thumbnailCloudinary.url}
    },{new:true});

    if (!thumbnail) {
        throw new apiError(500,"thumbnail is not update internal server error")
    }

   
    return res
    .status(200)
    .json(new apiResponse(200,video,"thumbnailupdated succussfully"))

})

const deleteVideo = asyncHandler(async (req, res) => {
    //TODO: delete video
    const { videoId } = req.params
    const deleteVideo = await Video.findByIdAndDelete(videoId,{new:true})
    if (!deleteVideo) {
        throw new apiError(400,"video not found to delete")
    }

    return res
    .status(200)
    .json(new apiResponse(200,{},"video deleted successfully"))
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideoDetails,
    deleteVideo,
    togglePublishStatus,
    updateVideoThumbnail
}


