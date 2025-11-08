import mongoose from 'mongoose'
import { DB_NAME } from '../constants.js'
import 'dotenv/config'

const connectDB = async ()=>{
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        
        if (connectionInstance) {
            console.log("Db connect successfully")
        }

    } catch (error) {
        console.log("mongodb connection error",error);
        process.exit(1);
    }
}

export default connectDB;