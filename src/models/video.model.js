import mongoose, { model, Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";


const VideoSchema = new Schema(
    {
        videoFile:{
            type:String,//cloudnery url
            required:true,
        },
        thumbnail:{
            type:String,//cloudnery url
            required:true,
        },
        title:{
            type:String,
            required:true,
        },
        description:{
            type:String,
            required:true,
        },
        duration:{
            type:Number,//cloudnery url
            required:true,
        },
        views:{
            type:Number,
            default:0
        },
        isPublised:{
            type:Boolean,
            default:true
        },
        owner:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        }

    },
    {
        timestamps:true
    }
)
//for using aggregation pipeline in the project 
VideoSchema.plugin(mongooseAggregatePaginate)

const Video = model("Video",VideoSchema) //name video because this is use in refer of user and many more
export default Video