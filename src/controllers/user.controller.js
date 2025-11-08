import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from '../utils/apiErrorHandler.js'
import User from '../models/user.model.js'
import { deleteFromCloudniary, uploadOnCloudinary } from '../utils/cloudineryFileUpload.js'
import { apiResponse } from "../utils/apiResponseHandler.js"
import jwt from 'jsonwebtoken'
import mongoose from "mongoose";


const genrateAccessAndRefershToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refresehToken = refreshToken;
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }
    } catch (error) {
        throw new apiError(500, error || "errror occure and refresh and genrate token")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    //get userdetails form frontend
    //validation email is valid, any entery is empty
    //check user is already exist or not
    //check image and avatar and upload
    //crreate user object and save in Db
    //remove password and refreash Token field form response
    //check user is created or not
    // send updated res to frontend without password and refreash token

    const { fullname, email, username, password } = await req.body;
    if ([fullname, email, username, password].some((field) => field?.trim() === "")) {
        throw new apiError(400, "all field are mendetory")
    }
    if (!email.includes("@")) {
        throw new apiError(400, "email is incorrect")

    }
    const existingUser = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (existingUser) {
        throw new apiError(409, "user is already exist")
    }

    // multer add files in req  we add multer middleware in user.route.js for avatar and coverImage
    const avatarLocalPath = req.files?.avatar[0]?.path
    // const coverImageLocalPath = req.files?.coverImage[0]?.path

    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath) {
        throw new apiError(400, "avatar file is required")
    }

    // upload them to cloudinery 
    const avatarCloudinary = await uploadOnCloudinary(avatarLocalPath)
    const coverImageCloudinary = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatarCloudinary) {
        throw new apiError(400, "avatar is not uploaded");
    }

    const user = await User.create({
        fullname,
        email,
        username: username.toLowerCase(),
        password,
        avatar: avatarCloudinary.url,
        coverImage: coverImageCloudinary?.url || "",
    })

    // check user is creted or not in database and remove property password and refreshToken(hide from user)
    const createdUser = await User.findById(user._id).select(
        "-password -refresehToken"
    )

    if (!createdUser) {
        throw new apiError(500, "internal server error in regesting a user")
    }


    return res.status(201).json(
        new apiResponse(200, createdUser, "user registerd successfully")
    )

})

const loginUser = asyncHandler(async (req, res) => {
    // req body form user
    // check user enter details or not
    //check user exist or not in db by email or name if no then tell user for signup
    // vaild password
    // access token and refresh token
    // send tokens in  cookes
    const { email, username, password } = await req.body;
    if (!(username || email)) {
        throw new apiError(400, "username or email is required")
    }

    const user = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (!user) {
        throw new apiError(404, "user is not regsitered");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new apiError(401, "password is incorrect")
    }

    const { accessToken, refreshToken } = await genrateAccessAndRefershToken(user._id);

    const loggedInUser = await User.findById(user._id).select("-password -refresehToken")

    const options = {
        //if we not use httpOnly and secure, any one can change is from the frontend which is not secure 
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new apiResponse(
                200,
                {
                    user: loggedInUser, accessToken, refreshToken
                },
                "User logged in successfully"
            )
        )


})

const logOutUser = asyncHandler(async (req, res) => {
    //create Auth.middleware.js
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            new: true
        }
    )

    const options = {
        //if we not use httpOnly and secure, any one can change is from the frontend which is not secure 
        httpOnly: true,
        secure: true
    }
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new apiResponse(200, {}, "user logout successfully"))


})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookie.refresehToken || req.body.refresehToken;
    console.log(incomingRefreshToken);
    
    if (!incomingRefreshToken) {
        throw new apiError(401, "unauthorize request")
    }

    try {

        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id)
        console.log(user);
        
        if (!user) {
            throw new apiError(401, "invalide refresh token")
        }

        if (incomingRefreshToken !== user?.refresehToken) {
            throw new apiError(401, "refersh token is expired or used")
        }
        const options = {
            httpOnly: true,
            secure: true
        }
        const { accessToken, newRefreshToken } = await genrateAccessAndRefershToken(user._id, options)
        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refresehToken", newRefreshToken, options)
            .json(new apiResponse(
                200,
                { accessToken, refresehToken: newRefreshToken },
                "Access token refresh successfully"
            ))

    } catch (error) {
        console.log(error,"error lost");
        
        throw new apiError(401, error?.message || "invalide refresh token")
    }



})

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    // for changing the password we can say that user is already login to do this so we can get user from our auth middleware 
    try {
        const user = await User.findById(req.user?._id);
        const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)
        if (!isPasswordCorrect) {
            throw new apiError(400, "invalid old password")
        }
        user.password = newPassword;
        await user.save({ validateBeforeSave: false })
        return res
            .status(200)
            .json(new apiResponse(200, {}, "Password changed successfully"))
    } catch (error) {
        throw new apiError(500, "internal server error password is not change")
    }
})

const getCurrentUser = asyncHandler(async (req, res) => {
    const user = req.user; //get from auth middleware
    return res.status(200)
        .json(new apiResponse(200,user,"user fetched successfully"))
})

const updateAccountDetails = asyncHandler(async (req, res) => {

    const { email, fullname } = req.body;
    if (!email || !fullname) {
        throw new apiError(400, "All fields are required")
    }

    const updateUser = await User.findByIdAndUpdate(req.user?._id, {
        $set: {
            fullname,
            email
        }
    }, { new: true }).select("-password -refreshToken");

    if (!updateUser) {
        throw new apiError(401, "Error occuer in save sure")
    }

    return res
        .status(200)
        .json(new apiResponse(200, updateUser, "user upadted successfully"))
})

const updateUserCoverImage = asyncHandler(async (req, res) => {
   try {
     const coverImageLocalPath = req.file?.path; //get from multter middleware
     if (!coverImageLocalPath) {
         throw new apiError(400, "CoverImage not found")
     }
     const coverImage = await uploadOnCloudinary(coverImageLocalPath)
 
     if (!coverImage) {
         throw new apiError(400, "Error while uploading on coverImage")
     }
 
     const user = await User.findByIdAndUpdate(
         req.user?._id,
         {
             $set: {
                 coverImage: coverImage.url
             }
         },
         {
             new: true
         }
     ).select("-password")
     const oldCoverImageUrl = req.user?.coverImage
     try {
         const deletedCoverImageResponse = await deleteFromCloudniary(oldCoverImageUrl)
         if (!deletedCoverImageResponse) {
             
             throw new apiError(400,"coverimage is not found for delete")
         }     
     } catch (error) {        
         throw new apiError(400,error,"Error while deleting old CoverImage")
     }
 
     return res
         .status(200)
         .json(new apiResponse(200, user, "CoverImage updated successfully"))
   } catch (error) {
    console.log(error);
    
    throw new apiError(400,"Error in updating coverImage")
   }
})

const updateUserAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file?.path; //get from multter middleware
    if (!avatarLocalPath) {
        throw new apiError(400, "avatar file is not found")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if (!avatar) {
        throw new apiError(400, "Error while uploading on avatar")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        {
            new: true
        }
    ).select("-password")

    const oldAvatarUrl = req.user?.avatar
    try {
        const deletedAvatarResponse = await deleteFromCloudniary(oldAvatarUrl)
        if (!deletedAvatarResponse) {
            throw new apiError(400,"Avatar not delete")
        }
        
    } catch (error) {
        throw new apiError(400,"Error while deleting avatar")
        
    }
    

    return res
        .status(200)
        .json(new apiResponse(200, user, "Avatar updated successfully"))

})

//join the subscription model to the user to get subscriber and chanel 

const getUserChannelProfile = asyncHandler(async(req,res)=>{
    const {username}=req.params
    if (!username?.trim) {
        throw new apiError(400,"username is missing")
    }
    const channel =  await User.aggregate([
        {
            $match:{
                username:username?.toLowerCase()
            }
        }, //first pipe line get only use case document in this case only document which have username in channel or subscriber

        // getting all subscriber who subscribe the channel
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField:"channel",
                as:"subscribers"
            }
        },
        // geting channel what a user subscribed
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField:"subscriber",
                as:"subscribedTO"
            }
        },
        //this fields will add into the user model by the mongodb 
        {
            $addFields:{
                subscriberCount:{
                    $size : "$subscribers"
                },
                channelSubscriberToCount:{
                    $size:"$subscribedTO"
                },
                isSubscribed:{
                    $cond:{
                        if:{    
                            $in:[req.user?._id,"$subscribers.subscriber"]
                        },
                        then:true,
                        else:false
                    }
                }
            }
        },
        {
            //vlaue to be show is marked as 1
            $project:{
                fullname:1,
                username:1,
                subscriberCount:1,
                channelSubscriberToCount:1,
                isSubscribed:1,
                avatar:1,
                coverImage:1,
                email:1,
                createdAt:1
            }
        }

    ])

    // console.log(channel);//fro more info (reading)

    if (!channel?.length) {
        throw new apiError(404,"channel doesn't exist")
    }

    return res
    .status(200)
    .json(new apiResponse(200,channel[0],"User channel fatched successfully"))
    
})

const getWatchHistory = asyncHandler(async (req,res)=>{
    const user = await User.aggregate([
        //note: _id given by the mongodb is not real id ,it just a string which futher change by the mongoose to get real id of document. internaly mongoose handel this id
        {
            $match:{
                //here _id:req.user?._id will not work because aggregate always send same data on mongodb so it send the id string which is not a real id so we send id throug mongoose such that it give here real id
                _id:new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            
            //join userWatchHistory to videos
            $lookup:{
                from:"videos",
                localField:"watchHistory",
                foreignField:"_id",
                as:"watchHistory",
                //join owner of video to user
                pipeline:[
                    {
                        $lookup:{
                            from:"users",
                            localField:"owner",
                            foreignField:"_id",
                            as:"owner",
                            //we don't want to save all data of user in owner so we choose only needed fileds
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1
                                    }
                                }
                            ]
                        }
                    },
                    //refineing the response of owner 
                    {
                        $addFields:{
                            owner:{
                                $first:"$owner" //it response a object that can be easly handle by frontend engg.
                            }
                        }
                    }
                ] 
            }
        },

    ])
    
    return res
    .status(200)
    .json(
        new apiResponse(
            200,
            user[0].watchHistory,
            "watch history fetched successfully"
        )
    )
})



export { 
    registerUser, 
    loginUser, 
    logOutUser, 
    refreshAccessToken, 
    changeCurrentPassword, 
    getCurrentUser, 
    updateAccountDetails, 
    updateUserAvatar, 
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
 }


