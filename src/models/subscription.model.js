import  { model, Schema } from "mongoose"


const subscriptionSchema = new Schema({
    channel:{
        type:Schema.Types.ObjectId, // one to whom "subscriber" is subscribing
        ref:"User"
    },
    subscriber:{
        type:Schema.Types.ObjectId, //one who is subscribing
        ref:"User"
    }
},{
    timestamps:true
})

const Subscripton = model("Subscription",subscriptionSchema)
export default Subscripton;