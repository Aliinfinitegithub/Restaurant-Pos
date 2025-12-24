import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./Modifiers.css";

const API_MODIFIERS = "https://localhost:7088/api/modifiers";
const API_INGREDIENTS = "https://localhost:7088/api/ingredients";

const Modifiers = () => {
  const [modifiers, setModifiers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [ingredient, setIngredient] = useState(null);
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchIngredients();
    fetchModifiers();
  }, []);

  const fetchIngredients = async () => {
    try {
      const res = await axios.get(API_INGREDIENTS);
      setIngredients(res.data);
    } catch (err) {
      console.error("Failed to fetch ingredients:", err);
    }
  };

  const fetchModifiers = async () => {
    try {
      const res = await axios.get(API_MODIFIERS);
      setModifiers(res.data);
    } catch (err) {
      console.error("Failed to fetch modifiers:", err);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const resetForm = () => {
    setTitle("");
    setIngredient(null);
    setCost("");
    setPrice("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !ingredient || !cost || !price) {
      return alert("All fields are required");
    }

    const payload = {
      Title: title.trim(),
      IngredientId: ingredient.id,
      Cost: parseFloat(cost),
      Price: parseFloat(price),
    };

    try {
      const res = await axios.post(API_MODIFIERS, payload);
      setModifiers((prev) => [res.data, ...prev]);
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error("POST /modifiers error:", err.response || err);
      alert(err.response?.data?.message || "Failed to add modifier");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this modifier?")) return;
    try {
      await axios.delete(`${API_MODIFIERS}/${id}`);
      setModifiers((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Failed to delete modifier:", err);
    }
  };

  return (
    <div className="modifiers-container">

      {/* Header */}
      <div className="top-bar">
        <h2>Modifiers</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Modifier
        </button>
      </div>

      {/* Grid of modifier cards */}
      <div className="modifier-grid">
        {modifiers.length ? (
          modifiers.map((m) => (
            <div className="modifier-card" key={m.id}>
              <div className="card-header">
                <h4>{m.title}</h4>
              </div>

              <div className="card-body">
                <p><span>Ingredient:</span> {m.ingredient?.name || "N/A"}</p>
                <p><span>Cost:</span> ${m.cost.toFixed(2)}</p>
                <p><span>Price:</span> ${m.price.toFixed(2)}</p>
              </div>

              <div className="card-footer">
                <button className="btn-delete" onClick={() => handleDelete(m.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-data">No modifiers available</p>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">

            <h3>Add Modifier</h3>

            <form onSubmit={handleSubmit}>

              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} />

              <label>Ingredient</label>
              <div className="dropdown" ref={dropdownRef}>
                <div
                  className="dropdown-selected"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  {ingredient ? ingredient.name : "Select ingredient"}
                </div>

                {dropdownOpen && (
                  <div className="dropdown-list">
                    {ingredients.map((ing) => (
                      <div
                        key={ing.id}
                        className="dropdown-item"
                        onClick={() => {
                          setIngredient(ing);
                          setDropdownOpen(false);
                        }}
                      >
                        {ing.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* FULL WIDTH INGREDIENT TABLE */}
              {ingredient && (
                <div className="ingredient-table-wrapper">
                  <table className="ingredient-info">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Cost</th>
                        <th>Price</th>
                        <th>Unit</th>
                        <th>Available Qty</th>
                        <th>Alert</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{ingredient.name}</td>
                        <td>${ingredient.cost}</td>
                        <td>${ingredient.price}</td>
                        <td>{ingredient.unit}</td>
                        <td>{ingredient.availableQty}</td>
                        <td>{ingredient.qtyAlert}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              <label>Modifier Cost</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />

              <label>Modifier Price</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />

              <div className="modal-actions">
                <button type="submit" className="btn-primary">Save</button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    resetForm();
                    setShowModal(false);
                  }}
                >
                  Cancel
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default Modifiers;
