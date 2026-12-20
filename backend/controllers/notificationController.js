
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const Group = require("../models/Group");

// Create a notification
const createNotification = async (req, res) => {
    try {
        const { groupId, recipientId, message, type } = req.body;

        // Validate required fields
        if (!groupId || !recipientId || !message || !type) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(groupId) ||
            !mongoose.Types.ObjectId.isValid(recipientId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided"
            });
        }

        // Check notification type
        if (!["payment_reminder", "settlement"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification type"
            });
        }

        // Check group
        const group = await Group.findById(groupId);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        // Check group ownership
        if (!group.createdBy || group.createdBy.toString() !== req.user.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the group creator can create notifications"
            });
        }

        // Check recipient belongs to group
        const isMember = group.members.some(
            (member) => member._id.toString() === recipientId
        );

        if (!isMember) {
            return res.status(400).json({
                success: false,
                message: "Recipient is not a member of this group"
            });
        }

        // Save notification
        const notification = new Notification({
            groupId,
            recipientId,
            message: message.trim(),
            type
        });

        const savedNotification = await notification.save();

        res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notification: savedNotification
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get notifications for a member
const getMemberNotifications = async (req, res) => {
    try {
        const { memberId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        // Find groups owned by the logged-in user
        const userGroups = await Group.find({
            createdBy: req.user
        }).select("_id");

        const groupIds = userGroups.map((group) => group._id);

        // Fetch notifications only from owned groups
        const notifications = await Notification.find({
            recipientId: memberId,
            groupId: { $in: groupIds }
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createNotification,
    getMemberNotifications
};
