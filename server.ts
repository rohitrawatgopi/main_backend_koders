import dotenv from "dotenv";
dotenv.config(); 

import cors from "cors";
import express, { type Application } from "express";
import helmet from "helmet";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.js";

import bookingRoutes from "./routes/bookings.js";
import eventRoutes from "./routes/events.js";
import helloRouter from "./routes/hello.js";

const app: Application = express();
const PORT: number = parseInt(process.env.PORT || "3000", 10);
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mainEvent";

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/hello", helloRouter);
app.use("/api/auth", authRoutes);
app.use("/api/event", eventRoutes);

app.use("/api/booking", bookingRoutes);

// MongoDB Connection
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected!");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });
