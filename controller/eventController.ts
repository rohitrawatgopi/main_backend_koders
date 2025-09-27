import { format } from "date-fns";
import type { Request, Response } from "express";
import Event from "../models/event.js";

const formatDate = (date: Date) => format(new Date(date), "dd-MMM-yyyy");

const generateEventStatus = (date: Date) => {
  const today = new Date();
  const eventDate = new Date(date);
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);

  if (eventDate > today) return "Upcoming";
  else if (eventDate.getTime() === today.getTime()) return "Ongoing";
  else return "Completed";
};

// Get all events
export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const events = await Event.find();
    const formatted = events.map((e) => ({
      ...e.toObject(),
      formatted_date: formatDate(e.date),
      status: generateEventStatus(e.date),
      available_seats: e.capacity - e.booked_seats.length,
    }));
    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch events" });
  }
};

// Get single event by ID
export const getEventById = async (req: Request, res: Response) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found" });

    res.json({
      ...event.toObject(),
      formatted_date: formatDate(event.date),
      status: generateEventStatus(event.date),
      available_seats: event.capacity - event.booked_seats.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch event" });
  }
};

// Create event
export const createEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      date,
      time,
      location,
      capacity,
      category,
      price,
      image_url,
    } = req.body;

    const userId = (req.user as { userId: string }).userId;

    const newEvent = await Event.create({
      title,
      description,
      date,
      time,
      location,
      capacity,
      category,
      price: price || 0,
      image_url: image_url || "",
      booked_seats: [],
      created_by: userId,
    });

    res.status(201).json({
      message: "Event created successfully",
      event: {
        ...newEvent.toObject(),
        formatted_date: formatDate(newEvent.date),
        status: generateEventStatus(newEvent.date),
        available_seats: newEvent.capacity - newEvent.booked_seats.length,
      },
    });
  } catch (error) {
    console.error("Create event error:", error);
    res.status(500).json({ error: "Failed to create event" });
  }
};

// Update event
export const updateEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      date,
      time,
      location,
      capacity,
      category,
      price,
      image_url,
    } = req.body;

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        date,
        time,
        location,
        capacity,
        category,
        price,
        image_url,
      },
      { new: true }
    );

    if (!updated) return res.status(404).json({ error: "Event not found" });

    res.json({
      message: "Event updated",
      event: {
        ...updated.toObject(),
        formatted_date: formatDate(updated.date),
        status: generateEventStatus(updated.date),
        available_seats: updated.capacity - updated.booked_seats.length,
      },
    });
  } catch (error) {
    console.error("Update event error:", error);
    res.status(500).json({ error: "Failed to update event" });
  }
};

// Delete event
export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Event not found" });

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Delete event error:", error);
    res.status(500).json({ error: "Failed to delete event" });
  }
};

// Search events by title or category

export const searchEvents = async (req: Request, res: Response) => {
  try {
    console.log("✅ search controller called");

    const search = req.query.search?.toString() || "";
    const location = req.query.location?.toString();
    const category = req.query.category?.toString();
    const date = req.query.date?.toString();

    const filters: any = {};

    if (search) {
      filters.$or = [
        { title: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    if (location) {
      filters.location = { $regex: location, $options: "i" };
    }

    if (category) {
      filters.category = { $regex: category, $options: "i" };
    }

    if (date) {
      const queryDate = new Date(date);
      const nextDay = new Date(queryDate);
      nextDay.setDate(queryDate.getDate() + 1);
      filters.date = { $gte: queryDate, $lt: nextDay };
    }

    console.log("filters applied:", filters);

    const events = await Event.find(filters).sort({ date: -1 });

    if (!events.length) {
      return res.status(404).json({ error: "Event not found" });
    }

    console.log("found events:", events.length);

    const formattedEvents = events.map((event) => ({
      ...event.toObject(),
      formatted_date: formatDate(event.date),
      status: generateEventStatus(event.date),
      available_seats: event.capacity - (event.booked_seats?.length || 0),
    }));

    return res.json({ events: formattedEvents });
  } catch (error) {
    console.error("Search events error:", error);
    return res.status(500).json({ error: "Failed to search events" });
  }
};
