const Notification = require("../models/notification.model");

const createNotification = async (data) => {
  try {
    const notification = await Notification.create(data);
    console.log(` Notification Created: ${data.type}`);
   
    return notification;
  } catch (error) {
    console.error("Notification Error:", error);
  }
};

const getNotifications = async () => {
  return await Notification.find().sort({ createdAt: -1 }).limit(10);
};

const markAsRead = async (id) => {
  return await Notification.findByIdAndUpdate(id, { isRead: true });
};

module.exports = { createNotification, getNotifications, markAsRead };