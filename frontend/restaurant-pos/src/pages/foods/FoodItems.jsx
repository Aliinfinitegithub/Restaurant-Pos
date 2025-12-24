import React, { useEffect, useState } from "react";
import axios from "axios";
import "./FoodItems.css";

const FoodItems = () => {
  const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7088";
  const [foodItems, setFoodItems] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewFood, setViewFood] = useState(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState(0);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const API_FOOD = `${BASE_URL}/api/fooditems`;
  const API_CATEGORY = `${BASE_URL}/api/category`;

  // ---------- Fetch Food Items ----------
  const fetchFoodItems = async () => {
    try {
      const res = await axios.get(API_FOOD);
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      setFoodItems(data);
    } catch (err) {
      console.error("Failed to fetch food items:", err);
      setFoodItems([]);
    }
  };

  // ---------- Fetch Categories ----------
  const fetchCategories = async () => {
    try {
      const res = await axios.get(API_CATEGORY);
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      setCategoriesList(data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategoriesList([]);
    }
  };

  // ---------- Live Update ----------
  const triggerLiveUpdate = () => {
    fetchFoodItems();
    fetchCategories();

    localStorage.setItem("food_update", Date.now());
    window.dispatchEvent(new Event("food_update_event"));
    window.dispatchEvent(new Event("category_update_event"));
  };

  useEffect(() => {
    fetchFoodItems();
    fetchCategories();

    const onStorage = (e) => {
      if (e.key === "food_update" || e.key === "category_update") triggerLiveUpdate();
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // ---------- Image Handler ----------
  const handleImageChange = (e, forView = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (forView && viewFood) {
      setViewFood((v) => ({
        ...v,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    } else {
      setImage(file);
    }
  };

  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image);
      if (viewFood?.imagePreview) URL.revokeObjectURL(viewFood.imagePreview);
    };
  }, [image, viewFood]);

  // ---------- Add Food ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !category || !description || !image || !cost || !price) {
      return alert("All fields are required!");
    }

    const formData = new FormData();
    formData.append("Name", name);
    formData.append("CategoryId", Number(category));
    formData.append("Description", description);
    formData.append("Cost", cost);
    formData.append("Price", price);
    formData.append("ImageFile", image);

    try {
      await axios.post(API_FOOD, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      triggerLiveUpdate();
      setName("");
      setCategory(0);
      setDescription("");
      setImage(null);
      setCost("");
      setPrice("");
      setShowModal(false);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      alert("Failed to add food item");
    }
  };

  // ---------- Update Food ----------
  const handleSaveView = async () => {
    if (!viewFood.name || !viewFood.categoryId || !viewFood.description || !viewFood.cost || !viewFood.price) {
      return alert("All fields are required.");
    }

    const formData = new FormData();
    formData.append("Id", viewFood.id);
    formData.append("Name", viewFood.name);
    formData.append("CategoryId", Number(viewFood.categoryId));
    formData.append("Description", viewFood.description);
    formData.append("Cost", viewFood.cost);
    formData.append("Price", viewFood.price);
    if (viewFood.imageFile) formData.append("ImageFile", viewFood.imageFile);

    try {
      await axios.put(`${API_FOOD}/${viewFood.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      triggerLiveUpdate();
      setViewFood(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update food item");
    }
  };

  // ---------- Delete Food ----------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) return;
    try {
      await axios.delete(`${API_FOOD}/${id}`);
      triggerLiveUpdate();
      if (viewFood?.id === id) setViewFood(null);
    } catch (err) {
      console.error(err);
      alert("Failed to delete food item");
    }
  };

  // ---------- Filter + Sort ----------
  const filtered = foodItems
    .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  // ---------- Pagination ----------
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayed = filtered.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const newTotal = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
    if (currentPage > newTotal) setCurrentPage(newTotal);
  }, [filtered.length]);

  // ---------- View/Edit Mode ----------
  if (viewFood) {
    return (
      <div className="food-container">
        <div className="top-bar" style={{ marginBottom: 20 }}>
          <h2>Food Item Details</h2>
          <button className="btn-cancel" onClick={() => setViewFood(null)}>
            Back to list
          </button>
        </div>
        <div className="view-card">
          <img src={viewFood.imagePreview || viewFood.imageUrl} alt={viewFood.name} />

          <label>Name</label>
          <input type="text" value={viewFood.name} onChange={(e) => setViewFood((v) => ({ ...v, name: e.target.value }))} />

          <label>Category</label>
          <select
            value={viewFood.categoryId || ""}
            onChange={(e) => setViewFood((v) => ({ ...v, categoryId: Number(e.target.value) }))}
          >
            <option value="">Select category</option>
            {categoriesList.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <label>Description</label>
          <textarea value={viewFood.description} onChange={(e) => setViewFood((v) => ({ ...v, description: e.target.value }))} />

          <label>Change Image</label>
          <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, true)} />

          <label>Cost</label>
          <input type="number" value={viewFood.cost} onChange={(e) => setViewFood((v) => ({ ...v, cost: e.target.value }))} />

          <label>Price</label>
          <input type="number" value={viewFood.price} onChange={(e) => setViewFood((v) => ({ ...v, price: e.target.value }))} />

          <div className="view-actions">
            <button className="btn-edit" onClick={handleSaveView}>Save</button>
            <button className="btn-delete" onClick={() => handleDelete(viewFood.id)}>Delete</button>
            <button className="btn-cancel" onClick={() => setViewFood(null)}>Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Main List ----------
  return (
    <div className="food-container">
      <div className="top-bar">
        <h2>Food Items</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search food items..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          />
          <select
            value={sortAsc ? "asc" : "desc"}
            onChange={(e) => { setSortAsc(e.target.value === "asc"); setCurrentPage(1); }}
          >
            <option value="asc">Sort A–Z</option>
            <option value="desc">Sort Z–A</option>
          </select>
          <button className="btn-add" onClick={() => setShowModal(true)}>+ Add Food</button>
        </div>
      </div>

      <div className="food-grid">
        {displayed.length ? (
          displayed.map((f) => (
            <div key={f.id} className="food-card">
              <img src={f.imageUrl} alt={f.name} />
              <div className="food-info">
                <p className="food-name">{f.name}</p>
                <p className="food-category">{categoriesList.find((c) => c.id === f.categoryId)?.name || "Unknown"}</p>
                <p className="food-price">${f.price?.toFixed(2) || "0.00"}</p>
                <button className="btn-view" onClick={() => setViewFood(f)}>View</button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-data">No food items found.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>◀ Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} className={`page-number ${currentPage === i + 1 ? "active" : ""}`} onClick={() => handlePageChange(i + 1)}>
              {i + 1}
            </button>
          ))}
          <button className="page-btn" disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Next ▶</button>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Add Food Item</h3>
            <form onSubmit={handleSubmit}>
              <label>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(Number(e.target.value))}>
                <option value={0}>Select category</option>
                {categoriesList.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} />

              <label>Image</label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              {image && <img src={URL.createObjectURL(image)} alt="preview" className="preview-img" />}

              <label>Cost</label>
              <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} />

              <label>Price</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />

              <div className="modal-actions">
                <button type="submit" className="btn-add">Save</button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setShowModal(false);
                    setName(""); setCategory(0); setDescription(""); setImage(null); setCost(""); setPrice("");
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

export default FoodItems;
