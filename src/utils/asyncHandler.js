// method 2
const asyncHandler =(requestHandler)=>{
    return (req,res,next)=>{
        Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))
    }
}

export {asyncHandler}






// const asyncHandler = (func) => { ()=>{} }

// const asyncHandler = (func) => { async ()=>{} }
    
// it is a higher order function
// we can write nested function like  line no.7 and 9, we are just removing the curly braces form the line no.7 or 9, in line 12
// boiler plate code for the api's using try catch(method 1)

// const asyncHandler = (func) => async (req,res,next)=>{
//     try {
//         await func(req,res,next)


//     } catch (error) {
//         res.status(error.code||500).json({
//             success:false,
//             message:error.message
//         })
//     }
// } 



