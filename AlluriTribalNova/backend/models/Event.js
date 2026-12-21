import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: "Village", required: true },
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    venue: { type: String, required: true, trim: true, maxlength: 250 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    registrationDeadline: { type: Date, default: null },
    attendeeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    status: { type: String, enum: ["scheduled", "cancelled", "completed"], default: "scheduled" },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

eventSchema.pre("validate", function validateEventDates() {
  if (this.startsAt && this.endsAt && this.endsAt <= this.startsAt) {
    this.invalidate("endsAt", "Event end time must be after its start time");
  }
});

eventSchema.index({ villageId: 1, startsAt: 1 });

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);

export default Event;

