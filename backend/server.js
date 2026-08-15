import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";

dotenv.config();

const app = express();

/*
  CORS
  Allows the React frontend to communicate with the backend.
*/
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

/*
  JSON body parser
*/
app.use(express.json());

/*
  Health check
  Useful for testing Render deployment.
*/
app.get("/", (req, res) => {
  res.json({
    message: "Finance Tracker API is running",
    status: "success",
  });
});

/*
  API routes
*/
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);

/*
  404 handler
*/
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl,
  });
});

/*
  Error handler
*/
app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(500).json({
    message: "Internal server error",
    error: err.message,
  });
});

/*
  MongoDB connection
*/
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    /*
      Exit so Render knows the deployment failed.
    */
    process.exit(1);
  }
};

/*
  Render provides process.env.PORT.
  Local development falls back to 5000.
*/
const PORT = process.env.PORT || 5000;

/*
  Start server only after MongoDB connects.
*/
const startServer = async () => {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();