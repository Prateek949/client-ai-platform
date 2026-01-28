const ticketService = require("../services/ticket.service");
const Ticket = require("../models/ticket.model");

const getAllTickets = async (req, res) => {
  try {
    const tickets = await ticketService.getAllTickets(req.query, req.user);
    res.status(200).json({ success: true, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createTicket = async (req, res) => {
  try {
    // req.user._id is populated by your protect middleware
    const ticket = await ticketService.createTicket(req.body, req.user._id);
    res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getTicketById = async (req, res) => {
  try {
    //  Pass req.user so service can filter internal data
     const { id } = req.params;
     
    const ticket = await ticketService.getTicketById(id, req.user);
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const updateTicketStatus = async (req, res) => {
  try {
    const ticket = await ticketService.updateTicketStatus(req.params.id, req.body.status);
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const bulkUpdateTickets = async (req, res) => {
  try {
    const { ids, updates } = req.body;
    if (!ids || !Array.isArray(ids)) return res.status(400).json({ message: "Invalid IDs" });
    await Ticket.updateMany({ _id: { $in: ids } }, { $set: updates });
    res.status(200).json({ success: true, message: `${ids.length} tickets updated.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { message, isInternal } = req.body;
    const authorName = req.user.name;
    const authorRole = req.user.role; 

    const ticket = await ticketService.addComment(
        req.params.id, 
        message, 
        authorName, 
        authorRole, 
        isInternal
    );
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const assignAgent = async (req, res) => {
  try {
    const { agentName } = req.body;
    const ticket = await ticketService.assignAgent(req.params.id, agentName);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getKanbanTickets = async (req, res) => {
  try {
    const data = await ticketService.getTicketsGroupedByStatus();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  bulkUpdateTickets,
  addComment,
  assignAgent,
  getKanbanTickets
};