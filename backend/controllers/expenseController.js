
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Group = require("../models/Group");

// Create a new expense
const createExpense = async (req, res) => {
    try {
        const {
            groupId,
            description,
            amount,
            paidBy,
            splitType,
            participants
        } = req.body;

        // 1. Validate required fields
        if (
            !groupId ||
            !description ||
            !amount ||
            !paidBy ||
            !splitType ||
            !Array.isArray(participants) ||
            participants.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // 2. Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(groupId) ||
            !mongoose.Types.ObjectId.isValid(paidBy)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid group or payer ID"
            });
        }

        // 3. Validate amount and split type
        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        if (!["equal", "custom"].includes(splitType)) {
            return res.status(400).json({
                success: false,
                message: "Split type must be equal or custom"
            });
        }

        const amountPaise = Math.round(numericAmount * 100);

        if (amountPaise < 1) {
            return res.status(400).json({
                success: false,
                message: "Amount must be at least ₹0.01"
            });
        }

        // 4. Find the group
        const group = await Group.findById(groupId);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        // 5. Check group ownership
        if (!group.createdBy || group.createdBy.toString() !== req.user.toString()) {
            return res.status(403).json({
                success: false,
                message: "Only the group creator can add expenses"
            });
        }

        // 6. Check whether payer belongs to the group
        const payerExists = group.members.some(
            (member) => member._id.toString() === paidBy
        );

        if (!payerExists) {
            return res.status(400).json({
                success: false,
                message: "Payer is not a member of this group"
            });
        }

        // 7. Validate participants
        const memberIds = participants.map(
            (participant) => participant.memberId
        );

        if (
            memberIds.some(
                (id) => !id || !mongoose.Types.ObjectId.isValid(id)
            ) ||
            new Set(memberIds).size !== memberIds.length
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or duplicate participants"
            });
        }

        const validMemberIds = group.members.map(
            (member) => member._id.toString()
        );

        const invalidParticipant = memberIds.some(
            (id) => !validMemberIds.includes(id)
        );

        if (invalidParticipant) {
            return res.status(400).json({
                success: false,
                message: "All participants must belong to the group"
            });
        }

        // 8. Calculate participant shares
        let expenseParticipants = [];

        if (splitType === "equal") {
            const baseShare = Math.floor(
                amountPaise / participants.length
            );

            const remainder = amountPaise % participants.length;

            expenseParticipants = participants.map(
                (participant, index) => ({
                    memberId: participant.memberId,
                    sharePaise: baseShare + (index < remainder ? 1 : 0)
                })
            );

        } else {
            expenseParticipants = participants.map((participant) => {
                const share = Number(participant.share);

                return {
                    memberId: participant.memberId,
                    sharePaise: Number.isFinite(share)
                        ? Math.round(share * 100)
                        : NaN
                };
            });

            const invalidShare = expenseParticipants.some(
                (participant) =>
                    !Number.isInteger(participant.sharePaise) ||
                    participant.sharePaise < 0
            );

            if (invalidShare) {
                return res.status(400).json({
                    success: false,
                    message: "Custom shares must be valid non-negative amounts"
                });
            }

            const totalShares = expenseParticipants.reduce(
                (total, participant) => total + participant.sharePaise,
                0
            );

            if (totalShares !== amountPaise) {
                return res.status(400).json({
                    success: false,
                    message: "Custom shares must add up to the total expense"
                });
            }
        }

        // 9. Save expense in database
        const newExpense = new Expense({
            groupId,
            description: description.trim(),
            amountPaise,
            paidBy,
            splitType,
            participants: expenseParticipants
        });

        const savedExpense = await newExpense.save();

        // 10. Return amounts in rupees
        res.status(201).json({
            success: true,
            message: "Expense added successfully",
            expense: {
                _id: savedExpense._id,
                groupId: savedExpense.groupId,
                description: savedExpense.description,
                amount: savedExpense.amountPaise / 100,
                paidBy: savedExpense.paidBy,
                splitType: savedExpense.splitType,
                participants: savedExpense.participants.map(
                    (participant) => ({
                        memberId: participant.memberId,
                        share: participant.sharePaise / 100
                    })
                ),
                createdAt: savedExpense.createdAt
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all expenses of a group
const getGroupExpenses = async (req, res) => {
    try {
        const { groupId } = req.params;

        // Validate group ID
        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid group ID"
            });
        }

        // Check whether group exists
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
                message: "Only the group creator can view expenses"
            });
        }

        // Find all expenses for this group
        const expenses = await Expense.find({ groupId })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: expenses.length,
            expenses: expenses.map((expense) => ({
                _id: expense._id,
                groupId: expense.groupId,
                description: expense.description,
                amount: expense.amountPaise / 100,
                paidBy: expense.paidBy,
                splitType: expense.splitType,
                participants: expense.participants.map((participant) => ({
                    memberId: participant.memberId,
                    share: participant.sharePaise / 100
                })),
                createdAt: expense.createdAt
            }))
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { createExpense, getGroupExpenses };
