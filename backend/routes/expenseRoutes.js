import express from "express";
import mongoose from "mongoose";
import Expense from "../models/Expense.js";

const router = express.Router();

/*
  ADD TRANSACTION
  POST /api/expenses
*/
router.post("/", async (req, res) => {
  try {
    const {
      user,
      title,
      amount,
      category,
      type,
      date,
      description,
    } = req.body;

    if (!user || !title || !amount || !category || !type) {
      return res.status(400).json({
        message:
          "user, title, amount, category and type are required",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        message: "Type must be income or expense",
      });
    }

    const transaction = await Expense.create({
      user,
      title,
      amount: Number(amount),
      category,
      type,
      date: date || new Date(),
      description: description || "",
    });

    res.status(201).json({
      message: "Transaction added successfully",
      transaction,
    });
  } catch (error) {
    console.error("Add transaction error:", error);

    res.status(500).json({
      message: "Failed to add transaction",
      error: error.message,
    });
  }
});


/*
  MONTHLY HISTORY

  IMPORTANT:
  This route MUST come before /:userId

  GET /api/expenses/history/:userId
*/
router.get("/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const history = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
        },
      },

      {
        $group: {
          _id: {
            year: {
              $year: "$date",
            },
            month: {
              $month: "$date",
            },
          },

          income: {
            $sum: {
              $cond: [
                {
                  $eq: ["$type", "income"],
                },
                "$amount",
                0,
              ],
            },
          },

          expenses: {
            $sum: {
              $cond: [
                {
                  $eq: ["$type", "expense"],
                },
                "$amount",
                0,
              ],
            },
          },

          transactions: {
            $sum: 1,
          },
        },
      },

      {
        $sort: {
          "_id.year": -1,
          "_id.month": -1,
        },
      },
    ]);

    const result = history.map((item) => ({
      year: item._id.year,
      month: item._id.month,
      income: item.income,
      expenses: item.expenses,
      balance: item.income - item.expenses,
      transactions: item.transactions,
    }));

    res.json(result);
  } catch (error) {
    console.error("Monthly history error:", error);

    res.status(500).json({
      message: "Failed to get monthly history",
      error: error.message,
    });
  }
});


/*
  GET ALL TRANSACTIONS FOR USER

  GET /api/expenses/:userId

  IMPORTANT:
  This comes AFTER /history/:userId
*/
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const transactions = await Expense.find({
      user: userId,
    }).sort({
      date: -1,
      createdAt: -1,
    });

    res.json(transactions);
  } catch (error) {
    console.error("Get transactions error:", error);

    res.status(500).json({
      message: "Failed to get transactions",
      error: error.message,
    });
  }
});


/*
  UPDATE TRANSACTION

  PUT /api/expenses/:id
*/
router.put("/:id", async (req, res) => {
  try {
    const {
      title,
      amount,
      category,
      type,
      date,
      description,
    } = req.body;

    if (!title || !amount || !category || !type) {
      return res.status(400).json({
        message:
          "title, amount, category and type are required",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        message: "Type must be income or expense",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const transaction = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        title,
        amount: Number(amount),
        category,
        type,
        date: date || undefined,
        description: description || "",
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.json({
      message: "Transaction updated successfully",
      transaction,
    });
  } catch (error) {
    console.error("Update transaction error:", error);

    res.status(500).json({
      message: "Failed to update transaction",
      error: error.message,
    });
  }
});


/*
  DELETE TRANSACTION

  DELETE /api/expenses/:id
*/
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid transaction ID",
      });
    }

    const transaction = await Expense.findByIdAndDelete(
      req.params.id
    );

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.json({
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Delete transaction error:", error);

    res.status(500).json({
      message: "Failed to delete transaction",
      error: error.message,
    });
  }
});


export default router;