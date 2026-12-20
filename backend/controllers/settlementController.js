
const mongoose = require("mongoose");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

// Calculate group balances and suggested settlements
const getGroupBalances = async (req, res) => {
    try {
        const { groupId } = req.params;

        // Validate group ID
        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid group ID"
            });
        }

        // Find group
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
                message: "Only the group creator can view balances"
            });
        }

        // Get all group expenses
        const expenses = await Expense.find({ groupId });

        // Get completed settlements only
        const completedSettlements = await Settlement.find({
            groupId,
            status: "completed"
        });

        // Initialize balances for every member
        const balances = {};

        group.members.forEach((member) => {
            balances[member._id.toString()] = {
                memberId: member._id,
                name: member.name,
                balancePaise: 0
            };
        });

        // Calculate net balances
        expenses.forEach((expense) => {
            // Credit the person who paid
            const payerId = expense.paidBy.toString();

            balances[payerId].balancePaise += expense.amountPaise;

            // Debit each participant's share
            expense.participants.forEach((participant) => {
                const memberId = participant.memberId.toString();

                balances[memberId].balancePaise -=
                    participant.sharePaise;
            });
        });

        // Adjust balances for completed settlements
        completedSettlements.forEach((settlement) => {
            const fromId = settlement.from.toString();
            const toId = settlement.to.toString();

            balances[fromId].balancePaise += settlement.amountPaise;
            balances[toId].balancePaise -= settlement.amountPaise;
        });

        // Separate creditors and debtors
        const creditors = [];
        const debtors = [];

        Object.values(balances).forEach((member) => {
            if (member.balancePaise > 0) {
                creditors.push({
                    ...member,
                    remainingPaise: member.balancePaise
                });
            }

            if (member.balancePaise < 0) {
                debtors.push({
                    ...member,
                    remainingPaise: Math.abs(member.balancePaise)
                });
            }
        });

        // Calculate suggested settlements
        const settlements = [];

        let i = 0;
        let j = 0;

        while (i < debtors.length && j < creditors.length) {
            const amountPaise = Math.min(
                debtors[i].remainingPaise,
                creditors[j].remainingPaise
            );

            settlements.push({
                from: {
                    memberId: debtors[i].memberId,
                    name: debtors[i].name
                },
                to: {
                    memberId: creditors[j].memberId,
                    name: creditors[j].name
                },
                amount: amountPaise / 100
            });

            debtors[i].remainingPaise -= amountPaise;
            creditors[j].remainingPaise -= amountPaise;

            if (debtors[i].remainingPaise === 0) {
                i++;
            }

            if (creditors[j].remainingPaise === 0) {
                j++;
            }
        }

        // Return balances and settlements in rupees
        res.status(200).json({
            success: true,
            balances: Object.values(balances).map((member) => ({
                memberId: member.memberId,
                name: member.name,
                balance: member.balancePaise / 100
            })),
            settlements
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Record a new settlement
const createSettlement = async (req, res) => {
    try {
        const {
            groupId,
            from,
            to,
            amount
        } = req.body;

        // Validate required fields
        if (!groupId || !from || !to || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(groupId) ||
            !mongoose.Types.ObjectId.isValid(from) ||
            !mongoose.Types.ObjectId.isValid(to)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ID provided"
            });
        }

        // Validate amount
        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        if (from === to) {
            return res.status(400).json({
                success: false,
                message: "Sender and receiver cannot be the same"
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
                message: "Only the group creator can record settlements"
            });
        }

        // Check both members belong to group
        const memberIds = group.members.map(
            (member) => member._id.toString()
        );

        if (!memberIds.includes(from) || !memberIds.includes(to)) {
            return res.status(400).json({
                success: false,
                message: "Both members must belong to the group"
            });
        }

        // Convert rupees to paise
        const amountPaise = Math.round(numericAmount * 100);

        if (amountPaise < 1) {
            return res.status(400).json({
                success: false,
                message: "Amount must be at least ₹0.01"
            });
        }

        // Save settlement as pending
        const settlement = new Settlement({
            groupId,
            from,
            to,
            amountPaise,
            status: "pending"
        });

        const savedSettlement = await settlement.save();

        res.status(201).json({
            success: true,
            message: "Settlement recorded successfully",
            settlement: {
                _id: savedSettlement._id,
                groupId: savedSettlement.groupId,
                from: savedSettlement.from,
                to: savedSettlement.to,
                amount: savedSettlement.amountPaise / 100,
                status: savedSettlement.status
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Mark a settlement as completed
const completeSettlement = async (req, res) => {
    try {
        const { settlementId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(settlementId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid settlement ID"
            });
        }

        const settlement = await Settlement.findById(settlementId);

        if (!settlement) {
            return res.status(404).json({
                success: false,
                message: "Settlement not found"
            });
        }

        // Find settlement's group
        const group = await Group.findById(settlement.groupId);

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
                message: "Only the group creator can complete this settlement"
            });
        }

        settlement.status = "completed";
        await settlement.save();

        res.status(200).json({
            success: true,
            message: "Settlement marked as completed",
            settlement: {
                _id: settlement._id,
                status: settlement.status
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all settlements of a group
const getGroupSettlements = async (req, res) => {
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
                message: "Only the group creator can view settlements"
            });
        }

        // Fetch settlements
        const settlements = await Settlement.find({ groupId })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: settlements.length,
            settlements: settlements.map((settlement) => ({
                _id: settlement._id,
                from: settlement.from,
                to: settlement.to,
                amount: settlement.amountPaise / 100,
                status: settlement.status,
                createdAt: settlement.createdAt
            }))
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getGroupBalances,
    createSettlement,
    completeSettlement,
    getGroupSettlements
};
