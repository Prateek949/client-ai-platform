const Ticket = require("../models/ticket.model");
const notificationService = require("./notification.service"); 
/**
 * AI-Driven Automation Rules
 * This runs every time a ticket is created or updated.
 */
const runAutomationRules = async (ticket) => {
  let changed = false;

  // RULE 1: Sentiment-Based Priority Escalation
  // If AI detects 'Negative' sentiment and priority isn't 'High', force it to 'High'.
  if (ticket.sentiment === "Negative" && ticket.priority !== "High") {
    ticket.priority = "High";
    ticket.activityLog.push({
      action: "AI Automation: Priority escalated due to Negative Sentiment.",
      createdAt: new Date()
    });

    await notificationService.createNotification({
      message: `AI Escalated Ticket: ${ticket.title} (Negative Sentiment Detected)`,
      ticketId: ticket._id,
      type: "AI_ESCALATION"
    });

    changed = true;
  }

  // RULE 2: Inactivity Reassignment
  // If a ticket is "New" for more than 4 hours, flag it as critical.
  const hoursSinceCreation = (new Date() - ticket.createdAt) / (1000 * 60 * 60);
  if (ticket.status === "New" && hoursSinceCreation > 4) {
    ticket.activityLog.push({
      action: "System Alert: Ticket stagnant for > 4hrs. Needs immediate assignment.",
      createdAt: new Date()
    });

     await notificationService.createNotification({
      message: `Critical: Ticket "${ticket.title}" is stagnant for > 4hrs.`,
      ticketId: ticket._id,
      type: "STAGNANT"
    });
    // You could also auto-assign to a 'Lead Agent' here
    changed = true;
  }

  if (changed) await ticket.save();
  return ticket;
};

module.exports = { runAutomationRules };