const express = require("express");
const router = express.Router();
const notificationController = require("../controller/notification.controller");

router.get("/", notificationController.getNotifications);
router.put("/:id/read", notificationController.markAsRead);

module.exports = router;