const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
    groupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Group",
        required: true
    },

    description: {
        type: String,
        required: true
    },

    amountPaise: {
        type: Number,
        required: true,
        min: 1
    },

    paidBy: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    splitType: {
        type: String,
        enum: ["equal", "custom"],
        required: true
    },

    participants: [
        {
            memberId: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },

            sharePaise: {
                type: Number,
                required: true,
                min: 0
            }
        }
    ]

}, {
    timestamps: true
});

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;