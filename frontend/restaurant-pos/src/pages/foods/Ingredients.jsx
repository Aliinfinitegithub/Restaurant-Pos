import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Ingredients.css";

const API_INGREDIENTS = "https://localhost:7088/api/ingredients";

const Ingredients = ({ onIngredientAdded }) => {
  const [ingredients, setIngredients] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [availableQty, setAvailableQty] = useState("");
  const [qtyAlert, setQtyAlert] = useState("");

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      const res = await axios.get(API_INGREDIENTS);
      setIngredients(res.data);
    } catch (err) {
      console.error("Error fetching ingredients:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !cost || !price || !unit || !availableQty || !qtyAlert) {
      return alert("All fields are required!");
    }

    const newIngredient = {
      name,
      cost: parseFloat(cost),
      price: parseFloat(price),
      unit,
      availableQty: parseFloat(availableQty),
      qtyAlert: parseFloat(qtyAlert),
    };

    try {
      const res = await axios.post(API_INGREDIENTS, newIngredient);
      setIngredients((prev) => [res.data, ...prev]);
      if (typeof onIngredientAdded === "function") onIngredientAdded(res.data);
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error("Failed to add ingredient:", err);
      alert("Failed to add ingredient");
    }
  };

  const resetForm = () => {
    setName("");
    setCost("");
    setPrice("");
    setUnit("");
    setAvailableQty("");
    setQtyAlert("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ingredient?")) return;
    try {
      await axios.delete(`${API_INGREDIENTS}/${id}`);
      setIngredients((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error("Failed to delete ingredient:", err);
      alert("Failed to delete ingredient");
    }
  };

  return (
    <div className="ingredients-container">
      <div className="top-bar">
        <h2>Ingredients</h2>
        <button className="btn-add" onClick={() => setShowModal(true)}>
          + Add Ingredient
        </button>
      </div>

      <div className="ingredient-grid">
        {ingredients.length ? (
          ingredients.map((i) => (
            <div key={i.id} className="ingredient-card">
              <div className="ingredient-header">
                <h4>{i.name}</h4>
              </div>
              <div className="ingredient-body">
                <p>
                  <span>Cost:</span> ${i.cost.toFixed(2)}
                </p>
                <p>
                  <span>Price:</span> ${i.price.toFixed(2)}
                </p>
                <p>
                  <span>Unit:</span> {i.unit}
                </p>
                <p>
                  <span>Qty:</span> {i.availableQty} <small>(Alert at {i.qtyAlert})</small>
                </p>
              </div>
              <div className="card-actions">
                <button className="btn-delete" onClick={() => handleDelete(i.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-data">No ingredients found.</p>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Add Ingredient</h3>
            <form onSubmit={handleSubmit}>
              <label>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

              <label>Cost</label>
              <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} />

              <label>Price</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />

              <label>Unit</label>
              <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} />

              <label>Available Quantity</label>
              <input
                type="number"
                value={availableQty}
                onChange={(e) => setAvailableQty(e.target.value)}
              />

              <label>Quantity Alert</label>
              <input type="number" value={qtyAlert} onChange={(e) => setQtyAlert(e.target.value)} />

              <div className="modal-actions">
                <button type="submit" className="btn-save">
                  Save
                </button>
                <button
                  type="button"
                  className="btn-cancel"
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

export default Ingredients;
