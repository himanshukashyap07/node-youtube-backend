import { app } from "./app.js";
import { PORT } from "./constants.js";
import connectDB from "./db/dbConnect.js";

connectDB().then(()=>{
    app.on("error",(error)=>{
        console.log("Error occure in the server run.");
        throw error
        
    })
    app.listen(PORT||8000,()=>{
        console.log("server is running at port 8000");
        
    }); 
}

).catch(()=>{
    console.log("mogodb connection failed");
    
})