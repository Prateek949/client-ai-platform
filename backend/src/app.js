const express = require("express");
const cors = require("cors");
const ticketRoutes = require("./routes/ticket.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const notificationRoutes = require("./routes/notification.route");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tickets",ticketRoutes); 
app.use("/api/analytics", analyticsRoutes);
app.use("/api/notifications", notificationRoutes);



module.exports = app;
