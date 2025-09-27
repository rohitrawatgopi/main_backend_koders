import mongoose, { Document, Schema } from "mongoose";

export interface IEvent extends Document {
  title: string;
  description: string;
  date: Date;
  time: string;
  location: string;
  category: string;
  capacity: number;
  booked_seats: mongoose.Types.ObjectId[];
  status: "Upcoming" | "Ongoing" | "Completed";
  created_by: mongoose.Types.ObjectId;
  price?: number;
  image_url?: string;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    capacity: { type: Number, required: true },
    booked_seats: [{ type: Schema.Types.ObjectId, ref: "User" }],
    status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Completed"],
      default: "Upcoming",
    },
    created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
    price: { type: Number, default: 0 },
    image_url: { type: String, default: "" },
  },
  { timestamps: true }
);


EventSchema.pre("save", function (next) {
  if (!this.date) return next();

  const today = new Date();
  const eventDate = new Date(this.date);
  today.setHours(0, 0, 0, 0);
  eventDate.setHours(0, 0, 0, 0);

  if (eventDate > today) this.status = "Upcoming";
  else if (eventDate.getTime() === today.getTime()) this.status = "Ongoing";
  else this.status = "Completed";

  next();
});

export default mongoose.model<IEvent>("Event", EventSchema);
