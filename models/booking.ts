import mongoose, { Document, Schema } from "mongoose";

export interface IBooking extends Document {
  booking_id: string;
  user_id: mongoose.Types.ObjectId;
  event_id: mongoose.Types.ObjectId;
  status: string;
  booked_at: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    booking_id: { type: String, required: true, unique: true },
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    event_id: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    status: { type: String, default: "confirmed" },
    booked_at: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>("Booking", BookingSchema);
