import mongoose, { isValidObjectId } from "mongoose"
import Subscription from "../models/subscription.model.js"
import { apiError } from "../utils/apiError.js"
import { apiResponse } from "../utils/apiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"


const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params
    const user = req.user
    if (!isValidObjectId(channelId)) {
        throw new apiError(400, "channel id is not valid")
    }
    if (!user) {
        throw new apiError(400, "unauthrazied user")
    }
    // TODO: toggle subscription
    const subscribed = await Subscription.findOne({
        channel: channelId
    })
    if (!subscribed) {
        const createSubscribed = await Subscription.create({
            channel: channelId,
            subscriber: user._id
        })
        if (!createSubscribed) {
            throw new apiError(400, "subscriber is not created")
        }
        throw res
            .status(200)
            .json(new apiResponse(200, createSubscribed, "subscribed create successfully"))
    }
    const deleteSubscribe = await Subscription.findOneAndDelete({
        channel: channelId,
        subscriber: user._id
    })

    if (!deleteSubscribe) {
        throw new apiError(400, "subscriber is not deleted")
    }
    throw res
        .status(200)
        .json(new apiResponse(200, {}, "subscribed create successfully"))
})

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params
    const subscribers = await Subscription.aggregate([
        {
            $match:{
                channel:mongoose.Types.ObjectId(channelId)
            }
        },
        {
            $project:{
                subscriber:1
            }
        }
    ])
    if (!subscribers) {
        throw new apiError(404,"subscriber is fetched or zero subscriber")
    }
    return res
    .status(200)
    .json(new apiResponse(200,subscribers[0],"subscriber fetched successfully"))
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;

    const channels = await Subscription.aggregate([
        {
            $match:{
                channel:mongoose.Types.ObjectId(subscriberId)
            }
        },
        {
            $project:{
                channel:1
            }
        }
    ])
    if (!channels) {
        throw new apiError(404,"channels is fetched or zero subscriber")
    }
    return res
    .status(200)
    .json(new apiResponse(200,channels[0],"channels fetched successfully"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}