import { apiError } from '../utils/apiErrorHandler.js';
import {asyncHandler} from '../utils/asyncHandler.js'
import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'

//always use next in middleware 
//next says work is compelte now you can continue from next segment
// we can user _ in the place of res when res is not use
const verifyJWT = asyncHandler(async (req, _,next)=>{
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ","");
    
        if (!token) {
            throw new apiError(401,"unauthorized request")
        }
    
        const decodedToken = jwt.verify(token,process.env.JWT_ACCESS_TOKEN_SECRET)
    
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
    
        if (!user) {
            
            throw new apiError(401,"invalide access token")
        }
    
        req.user = user;
        next();
    } catch (error) {
        throw new apiError(401,error?.message || "invalid access token")
    }


})

export {verifyJWT}