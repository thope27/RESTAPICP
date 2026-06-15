const mongoose = require("mongoose");




const dbConnect = async () => {
    try {
            // Connect MongoDB
await mongoose.connect(process.env.MONGODB_URI)
  

console.log("MongoDB Connected")
    }catch (error) {
        console.log(error)
    }
}


module.exports = {  dbConnect  }