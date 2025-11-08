import express from "express"
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv';


dotenv.config();


const app = express();



// allow for the frontend connection
app.use(cors(
    {
        origin:process.env.CORS_ORIGIN,
        credentials:true
    }
))

//limit the json res form the frontend only 16kb file is allow
app.use(express.json({
    limit:"16kb"
}))

// to tell the express that we can use url fatch(so for encoding of the url we use this)
app.use(express.urlencoded({extended:true,limit:"16kb"}))

// allow public folder static data in whole project
app.use(express.static("public"))

//we can use cookie in our website
app.use(cookieParser())

// routes import
import userRouter from "./routes/user.route.js";
import videoRouter from "./routes/video.route.js"
// import healthcheckRouter from "./routes/healthcheck.route.js"
// import tweetRouter from "./routes/tweet.route.js"
// import subscriptionRouter from "./routes/subscription.route.js"
// import commentRouter from "./routes/comment.route.js"
// import likeRouter from "./routes/like.route.js"
// import playlistRouter from "./routes/playlist.route.js"
// import dashboardRouter from "./routes/dashboard.route.js"

//routes
app.use("/api/v1/videos", videoRouter)
app.use("/api/v1/user", userRouter)
// app.use("/api/v1/healthcheck", healthcheckRouter)
// app.use("/api/v1/tweets", tweetRouter)
// app.use("/api/v1/subscriptions", subscriptionRouter)
// app.use("/api/v1/comments", commentRouter)
// app.use("/api/v1/likes", likeRouter)
// app.use("/api/v1/playlist", playlistRouter)
// app.use("/api/v1/dashboard", dashboardRouter)
export {app} 


// imp! for production
// app.use(cors({
//     origin:process.env.CORS_ORIGIN,  //this the url of the frontent only this url have access of code
//     Credential:true
// }))