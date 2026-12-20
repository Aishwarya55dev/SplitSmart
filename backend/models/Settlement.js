
const mongoose = require("mongoose");

const settlementSchema = new mongoose.Schema({

    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Group",
        required: true
    },

    from: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    to: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    amountPaise: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        enum: ["pending", "completed"],
        default: "pending"
    }

}, {
    timestamps: true
});

const Settlement = mongoose.model(
    "Settlement",
    settlementSchema
);

module.exports = Settlement;
