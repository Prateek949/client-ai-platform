const Ticket = require("../models/ticket.model");

/**
 * Internal Helper to calculate SLA on the fly for Analytics
 */
const calculateSLAStatus = (createdAt, slaDeadline) => {
  const now = new Date();
  const totalTime = new Date(slaDeadline) - new Date(createdAt);
  const remainingTime = new Date(slaDeadline) - now;

  if (remainingTime <= 0) return "Breached";
  if (remainingTime <= totalTime * 0.25) return "At Risk";
  return "On Track";
};

const getDashboardAnalytics = async () => {
  const tickets = await Ticket.find();
  const now = new Date();

  // Initialize Stats
  const slaStats = { onTrack: 0, atRisk: 0, breached: 0 };
  const statusStats = {};
  const agentStats = {};
  const sentimentStats = { Positive: 0, Neutral: 0, Negative: 0 };
  
  let totalHours = 0;
  let resolvedCount = 0;

  tickets.forEach(ticket => {
    // 1. Calculate SLA Status (The missing piece!)
    const sla = calculateSLAStatus(ticket.createdAt, ticket.slaDeadline);
    if (sla === "On Track") slaStats.onTrack++;
    else if (sla === "At Risk") slaStats.atRisk++;
    else slaStats.breached++;

    // 2. Status Distribution
    statusStats[ticket.status] = (statusStats[ticket.status] || 0) + 1;

    // 3. Agent Workload
    const agent = ticket.assignedTo || "Unassigned";
    agentStats[agent] = (agentStats[agent] || 0) + 1;

    // 4. Sentiment
    if (sentimentStats[ticket.sentiment] !== undefined) {
      sentimentStats[ticket.sentiment]++;
    }

    // 5. Avg Resolution Time
    const resolved = ticket.statusHistory.find(s => s.status === "Resolved");
    if (resolved) {
      totalHours += (new Date(resolved.changedAt) - new Date(ticket.createdAt)) / (1000 * 60 * 60);
      resolvedCount++;
    }
  });

  const avgResolutionTime = resolvedCount > 0 
    ? Number((totalHours / resolvedCount).toFixed(2)) 
    : 0;

  return {
    totalTickets: tickets.length,
    slaStats,
    statusStats,
    agentStats,
    sentimentStats,
    avgResolutionTime,
  };
};

module.exports = { getDashboardAnalytics };