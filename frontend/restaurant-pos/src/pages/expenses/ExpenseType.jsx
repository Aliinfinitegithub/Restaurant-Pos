import React, { useState, useEffect } from "react";
import {
  getExpenseTypes,
  createExpenseType,
  updateExpenseType,
  deleteExpenseType,
} from "../../services/ExpenseTypeApi";
import "./ExpenseType.css";

const ExpenseType = () => {
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    fetchExpenseTypes();
  }, []);

  const fetchExpenseTypes = async () => {
    try {
      const data = await getExpenseTypes();
      setExpenseTypes(data);
    } catch (error) {
      console.error("Error fetching expense types:", error);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return alert("Please enter an expense type name.");
    try {
      if (editItem) {
        await updateExpenseType(editItem.id, { id: editItem.id, name });
      } else {
        await createExpenseType({ name });
      }
      setShowModal(false);
      setName("");
      setEditItem(null);
      fetchExpenseTypes();
    } catch (error) {
      console.error("Error saving expense type:", error);
    }
  };

  const handleEdit = (type) => {
    setEditItem(type);
    setName(type.name);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense type?")) return;
    try {
      await deleteExpenseType(id);
      fetchExpenseTypes();
    } catch (error) {
      console.error("Error deleting expense type:", error);
    }
  };

  return (
    <div className="expense-type-container">
      {/* Header */}
      <div className="top-bar">
        <h2>Expense Types</h2>
        <button className="btn-add" onClick={() => setShowModal(true)}>
          + Create Expense Type
        </button>
      </div>

      {/* Expense Grid */}
      {expenseTypes.length > 0 ? (
        <div className="expense-grid">
          {expenseTypes.map((type) => (
            <div key={type.id} className="expense-card">
              <h4>{type.name}</h4>
              <div className="card-actions">
                <button className="btn-edit" onClick={() => handleEdit(type)}>
                  Edit
                </button>
                <button className="btn-delete" onClick={() => handleDelete(type.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="no-data">No expense types yet. Click “Create” to add one.</p>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>{editItem ? "Edit Expense Type" : "Create Expense Type"}</h3>
            <label>Expense Type Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter expense type name"
            />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn-add" onClick={handleSave}>
                {editItem ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseType;
