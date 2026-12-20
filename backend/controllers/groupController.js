const Group = require("../models/Group");

// Create a new group
const createGroup = async (req, res) => {
    try {
        const { name, members } = req.body;

        
        const newGroup = new Group({
    name,
    members,
    createdBy: req.user
});
        const savedGroup = await newGroup.save();

        res.status(201).json({
            success: true,
            message: "Group created successfully",
            group: savedGroup
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Get all groups
const getGroups = async (req, res) => {
    try {
        console.log("Logged-in user ID:", req.user);
        const groups = await Group.find({ createdBy: req.user });

        res.status(200).json({
            success: true,
            count: groups.length,
            groups
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get a single group by ID
const getGroupById = async (req, res) => {
    try {
        
        const group = await Group.findOne({
    _id: req.params.id,
    createdBy: req.user
});

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        res.status(200).json({
            success: true,
            group
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = { createGroup, getGroups, getGroupById };