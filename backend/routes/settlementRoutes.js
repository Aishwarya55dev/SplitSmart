const express = require("express");
const router = express.Router();


const {
    getGroupBalances,
    createSettlement,
    completeSettlement,
    getGroupSettlements
} = require("../controllers/settlementController");
// Get group balances
router.get("/group/:groupId", getGroupBalances);

// Record a settlement
router.post("/", createSettlement);
router.patch("/:settlementId/complete", completeSettlement);
// Get settlement history
router.get("/group/:groupId/history", getGroupSettlements);

module.exports = router;