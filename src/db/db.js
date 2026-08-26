import mongoose from "mongoose";
import dns from "node:dns/promises";



dns.setServers(["8.8.8.8"]);
export const connectDB = async ()=>{
     if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }
     try {
          await mongoose.connect(process.env.MONGODB_URI)
          console.log('✅ MongoDB Connected')
     } catch (error) {
        console.log('❌ MongoDB Connection Error:', error)
        process.exit(1);
     }
}