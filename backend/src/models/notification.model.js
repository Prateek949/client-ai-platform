const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: String, default: "Admin" },
  message: { type: String, required: true },
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket" },
  type: { type: String, enum: ["SLA_BREACH", "AI_ESCALATION", "STAGNANT"], required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Notification", notificationSchema);