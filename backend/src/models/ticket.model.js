const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  // --- YOUR ORIGINAL FIELDS (DO NOT TOUCH) ---
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: "General" },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium"
  },
  sentiment: {
    type: String,
    enum: ["Positive", "Negative", "Neutral"],
    default: "Neutral"
  },
  status: {
    type: String,
    enum: ["New", "Assigned", "In Progress", "Waiting", "Resolved", "Closed"],
    default: "New"
  },
  statusHistory: [{
    status: String,
    changedAt: Date
  }],
  comments: [{
    message: String,
    author: String,
    createdAt: { type: Date, default: Date.now },
    // 🆕 ADDED: To hide internal team notes from the Client Portal
    isInternal: { type: Boolean, default: false } 
  }],
  assignedTo: { type: String, default: "Unassigned" },
  activityLog: [{
    action: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  slaDeadline: { type: Date },

  // --- 🆕 NEW FIELDS ADDED FOR CLIENT PORTAL & UNIQUE FEATURES ---

  // 1. Ownership (Essential so Clients only see their own tickets)
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  clientEmail: { type: String }, // For quick filtering

  // 2. Sub-Status (This drives the "Amazon-style" progress bar)
  // Even if status is "In Progress", client sees "Testing" or "Fixing"
  subStatus: {
    type: String,
    enum: ["Investigation", "Development", "Testing", "Deployment", "Final Review"],
    default: "Investigation"
  },

  // 3. Client Satisfaction (CSAT) - Added after ticket is Resolved
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    submittedAt: Date
  },

  // 4. Organization Tags
  tags: [{ type: String }] 

}, { timestamps: true }); // Automatically adds updatedAt for the client

module.exports = mongoose.model("Ticket", ticketSchema);