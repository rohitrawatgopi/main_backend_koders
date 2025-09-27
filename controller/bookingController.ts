import type { Request, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/booking.js";
import Event from "../models/event.js";

const generateBookingId = (): string => {
  const now = new Date();
  const month = now.toLocaleString("default", { month: "short" }).toUpperCase();
  const year = now.getFullYear();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `BKG-${month}${year}-${random}`;
};

const formatDate = (date: Date): string => {
  const d = new Date(date);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = d.getDate().toString().padStart(2, "0");
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

//booking create contorller
export const createBooking = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.body;
    const userId = (req.user as { userId: string }).userId;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ error: "Event not found" });

    const eventDateTime = new Date(
      `${event.date.toISOString().split("T")[0]}T${event.time}`
    );
    if (event.status == "Completed")
      return res
        .status(400)
        .json({ error: "Cannot book tickets for past events" });

    if ((event.booked_seats?.length || 0) >= event.capacity)
      return res.status(400).json({ error: "Event is at full capacity" });

    if (event.booked_seats.some((id) => id.toString() === userId))
      return res
        .status(400)
        .json({ error: "You have already booked this event" });

    const bookingId = generateBookingId();

    // Create booking
    const newBooking = await Booking.create({
      booking_id: bookingId,
      user_id: userId,
      event_id: eventId,
      status: "confirmed",
    });

    // Update event seats
    event.booked_seats.push(new mongoose.Types.ObjectId(userId));
    await event.save();

    // Send success response **before optional logging**
    res.status(201).json({
      message: "Booking created successfully",
      booking: {
        ...newBooking.toObject(),
        event: {
          ...event.toObject(),
          formatted_date: formatDate(event.date),
        },
      },
    });

    // Optional logging (if fails, it won't break main booking)
    try {
      await Booking.create({
        user_id: userId,
        booking_id: bookingId,
        action: "BOOKING_CREATED",
        details: { eventId, timestamp: new Date().toISOString() },
      });
    } catch (logError) {
      console.error("Booking log failed:", logError);
    }
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ error: "Failed to create booking" });
  }
};

//booking cancel contorller
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // Event ID
    const userId = (req.user as { userId: string }).userId;

    // Step 1: Event find karo
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: "Event not found" });

    // Step 2: Check if user has booked
    if (!event.booked_seats.some((uid) => uid.toString() === userId)) {
      return res.status(400).json({ error: "User has not booked this event" });
    }

    // Step 3: Prevent cancel for past/ongoing events
    const eventDateTime = new Date(
      `${event.date.toISOString().split("T")[0]}T${event.time}`
    );
    if (event.status == "Ongoing" || event.status == "Completed") {
      return res
        .status(400)
        .json({ error: "Cannot cancel past or ongoing event booking" });
    }

    // Step 4: Remove user from booked_seats
    event.booked_seats = event.booked_seats.filter(
      (uid) => uid.toString() !== userId
    );

    await event.save();

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
};

//booking getall contorller
export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

   
    const events = await Event.find({ booked_seats: userId }).sort({
      date: -1,
    });

    res.json({ bookings: events });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};
