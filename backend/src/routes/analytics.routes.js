const express = require("express");
const router = express.Router();
const analyticsController = require("../controller/analytics.controller");
const { protect, authorize } = require("../middleware/auth.middleware");

router.get("/", protect, authorize("Admin", "Team Leader"), analyticsController.getDashboardAnalytics);

module.exports = router;
