import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";

dotenv.config();
const port = process.env.PORT;

if (!port) {
  console.error("Failed to start server: PORT is not configured.");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("Failed to start server: JWT_SECRET is not configured.");
  process.exit(1);
}

connectDB()
  .then(() => {
    console.log("Connected to Database");
    app.listen(port, () => {
      console.log(`Server listening at http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to Database:", err.message);
    process.exit(1);
  });
