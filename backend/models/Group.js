const mongoose = require("mongoose");

// Schema for group members
const memberSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    upiId: {
        type: String,
        required: true
    }
});

// Schema for groups
const groupSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    members: [memberSchema],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

// Create Group model
const Group = mongoose.model("Group", groupSchema);

module.exports = Group;