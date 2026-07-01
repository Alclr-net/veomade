import mongoose from "mongoose";
import "dotenv/config";

const connectDb = async () => {
  try {
    const connectionInstance = await mongoose.connect(process.env.DATABASE_URI);
    console.log("mongoDB connected:", connectionInstance.connection.host);
  } catch (error) {
    console.errror(error);
    process.exit(1);
  }
};

export default connectDb