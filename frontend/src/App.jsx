import { useEffect, useState } from "react";
import "./App.css";
import Login from "./Login";

const API = "http://localhost:5000";

function App() {
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.id;

  const [transactions, setTransactions] = useState([]);
  const [monthlyHistory, setMonthlyHistory] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");

  const [editingId, setEditingId] = useState(null);

  const loadTransactions = async () => {
    if (!userId) return;

    try {
      const response = await fetch(`${API}/api/expenses/${userId}`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setTransactions(data);
      }
    } catch (error) {
      console.error("Failed to load transactions:", error);
    }
  };

  const loadMonthlyHistory = async () => {
    if (!userId) return;

    try {
      const response = await fetch(
        `${API}/api/expenses/history/${userId}`
      );

      const data = await response.json();

      if (Array.isArray(data)) {
        setMonthlyHistory(data);
      }
    } catch (error) {
      console.error("Failed to load monthly history:", error);
    }
  };

  useEffect(() => {
    if (userId) {
      loadTransactions();
      loadMonthlyHistory();
    }
  }, [userId]);

  const refreshData = () => {
    loadTransactions();
    loadMonthlyHistory();
  };

  const addOrUpdateTransaction = async (e) => {
    e.preventDefault();

    if (!title || !amount) {
      alert("Please enter title and amount");
      return;
    }

    try {
      const url = editingId
        ? `${API}/api/expenses/${editingId}`
        : `${API}/api/expenses`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: userId,
          title,
          amount: Number(amount),
          category,
          type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Something went wrong");
        return;
      }

      resetForm();
      refreshData();
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  const editTransaction = (transaction) => {
    setEditingId(transaction._id);
    setTitle(transaction.title);
    setAmount(transaction.amount);
    setCategory(transaction.category);
    setType(transaction.type);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteTransaction = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/api/expenses/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete transaction");
        return;
      }

      refreshData();
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setEditingId(null);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  const getMonthName = (monthNumber) => {
    const date = new Date(2000, monthNumber - 1, 1);

    return date.toLocaleString("en-US", {
      month: "long",
    });
  };

  if (!userId) {
    return <Login onLogin={() => window.location.reload()} />;
  }

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Finance Tracker</h1>
          <p>Welcome, {user.name}</p>
        </div>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </header>

      <main className="container">
        {/* Summary */}
        <section className="summary">
          <div className="card balance">
            <span>Total Balance</span>
            <h2>₹{balance.toLocaleString()}</h2>
          </div>

          <div className="card income">
            <span>Total Income</span>
            <h2>₹{income.toLocaleString()}</h2>
          </div>

          <div className="card expense">
            <span>Total Expenses</span>
            <h2>₹{expenses.toLocaleString()}</h2>
          </div>
        </section>

        {/* Add / Edit + Transactions */}
        <section className="content">
          <div className="card form-card">
            <h2>
              {editingId ? "Edit Transaction" : "Add Transaction"}
            </h2>

            <form onSubmit={addOrUpdateTransaction}>
              <label>Title</label>

              <input
                type="text"
                placeholder="e.g. Grocery"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label>Amount</label>

              <input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <label>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Food</option>
                <option>Salary</option>
                <option>Shopping</option>
                <option>Transport</option>
                <option>Bills</option>
                <option>Entertainment</option>
                <option>Other</option>
              </select>

              <label>Type</label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <button type="submit">
                {editingId
                  ? "Update Transaction"
                  : "Add Transaction"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </form>
          </div>

          <div className="card transactions">
            <h2>Recent Transactions</h2>

            {transactions.length === 0 ? (
              <p className="empty">No transactions yet.</p>
            ) : (
              transactions.map((transaction) => (
                <div
                  className="transaction"
                  key={transaction._id}
                >
                  <div>
                    <strong>{transaction.title}</strong>

                    <small>{transaction.category}</small>
                  </div>

                  <div className="transaction-right">
                    <span className={transaction.type}>
                      {transaction.type === "income" ? "+" : "-"}₹
                      {transaction.amount.toLocaleString()}
                    </span>

                    <button
                      className="edit-button"
                      onClick={() =>
                        editTransaction(transaction)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        deleteTransaction(transaction._id)
                      }
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Monthly History */}
        <section className="card monthly-history">
          <h2>Monthly History</h2>

          {monthlyHistory.length === 0 ? (
            <p className="empty">
              No monthly history available yet.
            </p>
          ) : (
            <div className="monthly-list">
              {monthlyHistory.map((month) => (
                <div
                  className="monthly-row"
                  key={`${month.year}-${month.month}`}
                >
                  <div className="month-name">
                    <strong>
                      {getMonthName(month.month)} {month.year}
                    </strong>

                    <small>
                      {month.transactions} transaction
                      {month.transactions !== 1 ? "s" : ""}
                    </small>
                  </div>

                  <div className="month-income">
                    <span>Income</span>
                    <strong>
                      ₹{month.income.toLocaleString()}
                    </strong>
                  </div>

                  <div className="month-expense">
                    <span>Expenses</span>
                    <strong>
                      ₹{month.expenses.toLocaleString()}
                    </strong>
                  </div>

                  <div
                    className={
                      month.balance >= 0
                        ? "month-balance positive"
                        : "month-balance negative"
                    }
                  >
                    <span>Balance</span>
                    <strong>
                      ₹{month.balance.toLocaleString()}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;