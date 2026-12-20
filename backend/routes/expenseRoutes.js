
const express = require("express");
const router = express.Router();


const {
    createExpense,
    getGroupExpenses
} = require("../controllers/expenseController");
// Create a new expense
router.post("/", createExpense);
// Get all expenses of a group
router.get("/group/:groupId", getGroupExpenses);
module.exports = router;
