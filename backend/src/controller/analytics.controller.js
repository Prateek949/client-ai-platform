const analyticsService = require("../services/analytics.services");

const getDashboardAnalytics = async (req, res) => {
  try {
    const analytics =
      await analyticsService.getDashboardAnalytics();

    res.status(200).json(analytics);
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({
      message: "Failed to fetch analytics",
    });
  }
};

module.exports = {
  getDashboardAnalytics,
};
