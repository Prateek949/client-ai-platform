const express = require("express");
const router = express.Router();
const ticketController = require("../controller/ticket.controller");
const { protect, authorize } = require("../middleware/auth.middleware");

router.use(protect); // Secure all routes

// 1. STATIC ROUTES FIRST (Exact matches)
router.get("/", ticketController.getAllTickets);
router.get("/client", ticketController.getAllTickets); // Client specific fetch
router.get("/kanban", ticketController.getKanbanTickets);
router.post("/create", ticketController.createTicket);
router.put("/bulk-update", authorize("Admin", "Team Leader"), ticketController.bulkUpdateTickets);

// 2. DYNAMIC ROUTES LAST (ID based matches)
router.get("/:id", ticketController.getTicketById); 
router.put("/:id/status", ticketController.updateTicketStatus);
router.post("/:id/comment", ticketController.addComment);
router.put("/:id/assign", ticketController.assignAgent);

module.exports = router;