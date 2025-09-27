import express from "express";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  searchEvents,
  updateEvent,
} from "../controller/eventController.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const eventRoutes = express.Router();

eventRoutes.get("/", getAllEvents);
// eventRoutes.get("/:search", getEventById);
eventRoutes.post("/", authenticateToken, requireAdmin, createEvent);
eventRoutes.put("/:id", authenticateToken, requireAdmin, updateEvent);
eventRoutes.delete("/:id", authenticateToken, requireAdmin, deleteEvent);

eventRoutes.get("/search", authenticateToken, searchEvents);

export default eventRoutes;
