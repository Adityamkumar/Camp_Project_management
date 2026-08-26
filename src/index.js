import dotenv from "dotenv/config";
import app from "./app.js";
import { connectDB } from "./db/db.js";

const PORT = process.env.PORT ?? 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is Running on Port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("MongoDB Connection Error: ", err);
    process.exit(1);
  });
