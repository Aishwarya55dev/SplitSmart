
const express = require("express");
const router = express.Router();

const {
    getGroupBalances,
    createSettlement,
    completeSettlement,
    getGroupSettlements
} = require("../controllers/settlementController");

const protect = require("../middleware/authMiddleware");

// Get group balances
router.get("/group/:groupId", protect, getGroupBalances);

// Create settlement
router.post("/", protect, createSettlement);

// Mark settlement as completed
router.patch("/:settlementId/complete", protect, completeSettlement);

// Get settlement history
router.get("/group/:groupId/history", protect, getGroupSettlements);

module.exports = router;
