import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'

cloudinary.config({
    cloud_name: "duqgybhtf",
    api_key: "175825924256918",
    api_secret: "FUg2HTOe-6xU-vU3KlIox51ztno"
})


const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null


        // upload file on cloudinery
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: 'auto'
        })

        // file has been uploaded successfully
        // console.log("fille uploded successfully",response.url);
        fs.unlinkSync(localFilePath)
        return response;

    } catch (error) {
        fs.unlinkSync(localFilePath) //remove the local save tempreary file as upload operation got faild

        return null

    }
}

const deleteFromCloudniary = async (localFilePath) => {
    try {
        if (!localFilePath) {
            return null
        }
        const response = await cloudinary.uploader
            .destroy(localFilePath,{resource_type:"image" ||"video"})

        return response

    } catch (error) {
        return null
    }
}


export { uploadOnCloudinary,deleteFromCloudniary}