// src/pages/expenses/Expenses.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../../services/Expensesapi"; // this is correct for expenses

import {
  getExpenseTypes
} from "../../services/ExpenseTypeApi"; // this is correct for expense types
import "./Expenses.css";

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [expenseTypes, setExpenseTypes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // ✅ Form fields
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseTypeId, setExpenseTypeId] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");

  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // ✅ Fetch Expenses
  const fetchExpenses = async () => {
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  };

  // ✅ Fetch Expense Types
  const fetchExpenseTypes = async () => {
    try {
      const data = await getExpenseTypes();
      setExpenseTypes(data);
    } catch (error) {
      console.error("Error fetching expense types:", error);
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchExpenseTypes();
  }, []);

  // ✅ Reset form
  const resetForm = () => {
    setTitle("");
    setAmount("");
    setExpenseTypeId("");
    setDescription("");
    setDate("");
    setSelectedExpense(null);
  };

  // ✅ Add Expense
  const handleAdd = async () => {
    if (!title || !amount || !expenseTypeId || !date) {
      alert("Please fill in all required fields.");
      return;
    }

    const newExpense = {
      title,
      amount: parseFloat(amount),
      expenseTypeId: parseInt(expenseTypeId),
      description,
      date,
    };

    try {
      console.log("Submitting Expense:", newExpense);
      await createExpense(newExpense);
      await fetchExpenses();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error("Error creating expense:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to create expense.");
    }
  };

  // ✅ View / Edit Expense
  const handleView = (expense) => {
    setSelectedExpense(expense);
    setTitle(expense.title);
    setAmount(expense.amount);
    setExpenseTypeId(expense.expenseTypeId);
    setDescription(expense.description || "");
    setDate(expense.date?.split("T")[0] || "");
    setShowViewModal(true);
  };

  // ✅ Update Expense
  const handleUpdate = async () => {
    if (!title || !amount || !expenseTypeId || !date) {
      alert("Please fill in all required fields.");
      return;
    }

    const updatedExpense = {
      id: selectedExpense.id,
      title,
      amount: parseFloat(amount),
      expenseTypeId: parseInt(expenseTypeId),
      description,
      date,
    };

    try {
      await updateExpense(selectedExpense.id, updatedExpense);
      await fetchExpenses();
      resetForm();
      setShowViewModal(false);
    } catch (error) {
      console.error("Error updating expense:", error);
    }
  };

  // ✅ Delete Expense
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    try {
      await deleteExpense(id);
      await fetchExpenses();
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  };

  // ✅ Sort
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  const sortedExpenses = useMemo(() => {
    let sortable = [...expenses];
    if (sortConfig.key) {
      sortable.sort((a, b) => {
        const valA = a[sortConfig.key]?.toString().toLowerCase() || "";
        const valB = b[sortConfig.key]?.toString().toLowerCase() || "";
        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return sortable;
  }, [expenses, sortConfig]);

  // ✅ Filter
  const filteredExpenses = sortedExpenses.filter(
    (exp) =>
      exp.title.toLowerCase().includes(search.toLowerCase()) ||
      (expenseTypes.find((t) => t.id === exp.expenseTypeId)?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (exp.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentExpenses = filteredExpenses.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="expenses-container">
      <div className="top-bar">
        <h2>💰 Expenses</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
          <button
            className="btn-add"
            onClick={async () => {
              await fetchExpenseTypes(); // refresh types before opening modal
              setShowModal(true);
            }}
          >
            + Add Expense
          </button>
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="table-wrapper">
        {currentExpenses.length > 0 ? (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort("title")}>Title</th>
                  <th onClick={() => handleSort("amount")}>Amount ($)</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th onClick={() => handleSort("date")}>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentExpenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>{exp.title}</td>
                    <td>{exp.amount}</td>
                    <td>{expenseTypes.find((t) => t.id === exp.expenseTypeId)?.name || "—"}</td>
                    <td>{exp.description || "—"}</td>
                    <td>{new Date(exp.date).toLocaleDateString()}</td>
                    <td className="action-buttons">
                      <button className="btn-view" onClick={() => handleView(exp)}>
                        View
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(exp.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ⟨ Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={`page-btn ${currentPage === i + 1 ? "active" : ""}`}
                  onClick={() => handlePageChange(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="page-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next ⟩
              </button>
            </div>
          </>
        ) : (
          <p className="no-data">No expenses found.</p>
        )}
      </div>

      {/* ===== ADD MODAL ===== */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Expense</h3>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <select value={expenseTypeId} onChange={(e) => setExpenseTypeId(e.target.value)}>
              <option value="">Select Expense Type</option>
              {expenseTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <textarea
              rows="3"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn-save" onClick={handleAdd}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== VIEW / EDIT MODAL ===== */}
      {showViewModal && (
        <div className="modal-backdrop" onClick={() => setShowViewModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>View / Edit Expense</h3>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <select value={expenseTypeId} onChange={(e) => setExpenseTypeId(parseInt(e.target.value))}>
              <option value="">Select Expense Type</option>
              {expenseTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            <textarea
              rows="3"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowViewModal(false)}>
                Close
              </button>
              <button className="btn-save" onClick={handleUpdate}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
