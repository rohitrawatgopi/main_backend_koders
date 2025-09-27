import express from "express";

import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from "../controller/bookingController.js";
import { authenticateToken } from "../middleware/auth.js";

const bookingRoutes = express.Router();

bookingRoutes.use(authenticateToken);

bookingRoutes.post("/", createBooking);
bookingRoutes.get("/", getUserBookings);

bookingRoutes.delete("/:id", cancelBooking);

export default bookingRoutes;
