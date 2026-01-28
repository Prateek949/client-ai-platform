const Ticket = require("../models/ticket.model");
const axios = require("axios");
const automationService = require("./automation.service");

/**
 * HELPER FUNCTION: formatTicketForUI
 */
const formatTicketForUI = (ticket) => {
  const ticketObj = ticket.toObject ? ticket.toObject() : ticket;

  const now = new Date();
  const slaDeadline = new Date(ticketObj.slaDeadline);
  const createdAt = new Date(ticketObj.createdAt);

  // TOTAL SLA TIME
  const totalTimeMs = slaDeadline - createdAt;
  const elapsedTimeMs = now - createdAt;

  // SLA PROGRESS (TIME BASED)
  let slaProgress = Math.round(
    (elapsedTimeMs / totalTimeMs) * 100
  );

  
  slaProgress = Math.min(Math.max(slaProgress, 0), 100);

 
  const statusFallback = {
    New: 10,
    Assigned: 30,
    "In Progress": 60,
    Waiting: 80,
    Resolved: 100,
    Closed: 100
  };

  if (Number.isNaN(slaProgress)) {
    slaProgress = statusFallback[ticketObj.status] || 0;
  }

  const remainingTimeMs = slaDeadline - now;
  const remainingTimeHours = Math.max(
    Number((remainingTimeMs / (1000 * 60 * 60)).toFixed(2)),
    0
  );

  return {
    ...ticketObj,
    slaProgress,             
    remainingTimeHours,
    slaStatus: calculateSLAStatus(createdAt, slaDeadline)
  };
};

/**
 * Calculate SLA deadline
 */
const calculateSLADeadline = (priority) => {
  const deadline = new Date();
  if (priority === "High") deadline.setHours(deadline.getHours() + 24);
  else if (priority === "Medium") deadline.setHours(deadline.getHours() + 48);
  else deadline.setHours(deadline.getHours() + 72);
  return deadline;
};

/**
 * Calculate SLA status
 */
const calculateSLAStatus = (createdAt, slaDeadline) => {
  const now = new Date();
  const totalTime = new Date(slaDeadline) - new Date(createdAt);
  const remainingTime = new Date(slaDeadline) - now;

  if (remainingTime <= 0) return "Breached";
  if (remainingTime <= totalTime * 0.25) return "At Risk";
  return "On Track";
};

/**
 * Create Ticket
 */
const createTicket = async (ticketData,userId) => {
  const { title, description, priority } = ticketData;

  const aiResponse = await axios.post("http://localhost:6000/analyze", {
    text: description,
  });

  let rawSentiment = aiResponse.data.sentiment || "Neutral";
  const sentiment = rawSentiment.charAt(0).toUpperCase() + rawSentiment.slice(1).toLowerCase();

  let finalPriority = priority;
  if (sentiment === "Negative" && priority === "Low") finalPriority = "Medium";
  if (sentiment === "Negative" && priority === "Medium") finalPriority = "High";

  const slaDeadline = calculateSLADeadline(finalPriority);

  const ticket = await Ticket.create({
    title,
    description,
    priority: finalPriority,
    createdBy: userId, //specific ticket owner
    sentiment,
    status: "New",
    statusHistory: [{ status: "New", changedAt: new Date() }],
    slaDeadline,
  });

  await automationService.runAutomationRules(ticket);
  return formatTicketForUI(ticket);
};

/**
 * Get All Tickets (Updated with Dynamic Filter Query)
 */
const getAllTickets = async (filters = {},user) => {
  const { status, priority, sentiment, assignedTo, search } = filters;
  
  // 1. Build dynamic MongoDB query
  let query = {};

  //if the user is client then it show their own ticket
  if(user && user.role==="Client"){
    query.createdBy=user._id;
  }

  
  if (status && status !== "All") query.status = status;
  if (priority && priority !== "All") query.priority = priority;
  if (sentiment && sentiment !== "All") query.sentiment = sentiment;
  if (assignedTo && assignedTo !== "All") query.assignedTo = assignedTo;

  // 2. Global Search Logic (Regex)
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } }, // i = case insensitive
      { description: { $regex: search, $options: "i" } }
    ];
  }

  // 3. Execute query
  const tickets = await Ticket.find(query).sort({ createdAt: -1 });
  
  return tickets.map((ticket) => formatTicketForUI(ticket));
};



/**
 * 3. Get Ticket By ID 
 */
const getTicketById = async (ticketId,user) => {
  
   const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("Ticket not found");

  const ticketObj = formatTicketForUI(ticket);

  // If the requester is a Client, remove internal comments
  if (user && user.role === "Client") {
    ticketObj.comments = ticketObj.comments.filter(comment => !comment.isInternal);
  }

  return ticketObj;
};


/**
 * Update Ticket Status
 */
const updateTicketStatus = async (ticketId, status) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("Ticket not found");

  ticket.status = status;
  ticket.statusHistory.push({ status, changedAt: new Date() });
  
  ticket.activityLog.push({
    action: `Status changed to ${status}`,
    createdAt: new Date(),
  });

  await ticket.save();
  await automationService.runAutomationRules(ticket);
  return formatTicketForUI(ticket);
};

/**
 * Add Comment
 */
const addComment = async (ticketId, message, author,authorRole) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("Ticket not found");
  const isInternal = authorRole !== "Client"?false:false; // Only agents can add internal comments
  ticket.comments.push({ message, author,authorRole,createdAt: new Date() });
  ticket.activityLog.push({
    action: ` ${authorRole} ${author} added a comment`,
    createdAt: new Date(),
  });

  await ticket.save();
  return formatTicketForUI(ticket);
};

/**
 * Assign Agent
 */
const assignAgent = async (ticketId, agentName) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("Ticket not found");

  ticket.assignedTo = agentName;
  ticket.activityLog.push({
    action: `Assigned to ${agentName}`,
    status: "Assigned",
    createdAt: new Date(),
  });

  await ticket.save();
  return formatTicketForUI(ticket);
};

const getTicketsGroupedByStatus = async () => {
  const tickets = await Ticket.find().lean();
  const groupedTickets = { New: [], Assigned: [], "In Progress": [], Waiting: [], Resolved: [], Closed: [] };
  tickets.forEach(ticket => { if (groupedTickets[ticket.status]) groupedTickets[ticket.status].push(ticket); });
  return groupedTickets;
};

module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  addComment,
  assignAgent,
  getTicketsGroupedByStatus
};