import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Categories.css";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewCategory, setViewCategory] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const API_BASE = "https://localhost:7088/api/category";

  // ---------- Fetch Categories ----------
  const fetchCategories = async () => {
    try {
      const res = await axios.get(API_BASE);
      const data = Array.isArray(res.data?.data) ? res.data.data : res.data;
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setCategories([]);
    }
  };

  // ---------- Live Update Listener ----------
  const handleLiveUpdate = () => fetchCategories();

  useEffect(() => {
    fetchCategories();

    const onStorage = (e) => e.key === "category_update" && handleLiveUpdate();
    const onEvent = () => handleLiveUpdate();

    window.addEventListener("storage", onStorage);
    window.addEventListener("category_update_event", onEvent);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("category_update_event", onEvent);
    };
  }, []);

  // ---------- Image Handler ----------
  const handleImageChange = (e, forView = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (forView && viewCategory) {
      setViewCategory((v) => ({
        ...v,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    } else {
      setImage(file);
    }
  };

  // ---------- Add Category ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !image) return alert("Name and Image are required!");

    const formData = new FormData();
    formData.append("Name", name);
    formData.append("Description", description);
    formData.append("ImageFile", image);
    formData.append("Status", true);

    try {
      const res = await axios.post(API_BASE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const newCategory = res.data?.data || res.data;

      setCategories((prev) => [newCategory, ...prev]);

      // Trigger live update for FoodItems
      localStorage.setItem("category_update", Date.now());
      window.dispatchEvent(new Event("category_update_event"));

      // Reset form
      setName("");
      setDescription("");
      setImage(null);
      setShowModal(false);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      alert("Failed to add category");
    }
  };

  // ---------- Update Category ----------
  const handleSaveView = async () => {
    if (!viewCategory.name) return alert("Name is required!");

    const formData = new FormData();
    formData.append("Id", viewCategory.id);
    formData.append("Name", viewCategory.name);
    formData.append("Description", viewCategory.description || "");
    formData.append("Status", viewCategory.status ?? true);
    if (viewCategory.imageFile) formData.append("ImageFile", viewCategory.imageFile);

    try {
      await axios.put(`${API_BASE}/${viewCategory.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setCategories((prev) =>
        prev.map((c) => (c.id === viewCategory.id ? { ...c, ...viewCategory } : c))
      );

      // Trigger live update for FoodItems
      localStorage.setItem("category_update", Date.now());
      window.dispatchEvent(new Event("category_update_event"));

      setViewCategory(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update category");
    }
  };

  // ---------- Delete Category ----------
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;

    try {
      await axios.delete(`${API_BASE}/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));

      // Trigger live update for FoodItems
      localStorage.setItem("category_update", Date.now());
      window.dispatchEvent(new Event("category_update_event"));

      if (viewCategory?.id === id) setViewCategory(null);
    } catch (err) {
      console.error(err);
      alert("Failed to delete category");
    }
  };

  // ---------- Filter + Sort ----------
  const filtered = categories
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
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

  // ---------- View/Edit Modal ----------
  if (viewCategory) {
    return (
      <div className="categories-container">
        <div className="top-bar" style={{ marginBottom: 20 }}>
          <h2>Category Details</h2>
          <button className="btn-cancel" onClick={() => setViewCategory(null)}>
            Back to list
          </button>
        </div>

        <div className="view-card">
          <img src={viewCategory.imagePreview || viewCategory.image} alt={viewCategory.name} />
          <label>Name</label>
          <input
            type="text"
            value={viewCategory.name}
            onChange={(e) => setViewCategory((v) => ({ ...v, name: e.target.value }))}
          />

          <label>Description</label>
          <textarea
            value={viewCategory.description || ""}
            onChange={(e) => setViewCategory((v) => ({ ...v, description: e.target.value }))}
          />

          <label>Change Image</label>
          <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, true)} />

          <div className="view-actions">
            <button className="btn-edit" onClick={handleSaveView}>
              Save
            </button>
            <button className="btn-delete" onClick={() => handleDelete(viewCategory.id)}>
              Delete
            </button>
            <button className="btn-cancel" onClick={() => setViewCategory(null)}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Main List ----------
  return (
    <div className="categories-container">
      <div className="top-bar">
        <h2>Categories</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
          <select
            value={sortAsc ? "asc" : "desc"}
            onChange={(e) => {
              setSortAsc(e.target.value === "asc");
              setCurrentPage(1);
            }}
          >
            <option value="asc">Sort A–Z</option>
            <option value="desc">Sort Z–A</option>
          </select>
          <button className="btn-add" onClick={() => setShowModal(true)}>
            + Add Category
          </button>
        </div>
      </div>

      <div className="category-grid">
        {displayed.length ? (
          displayed.map((cat) => (
            <div key={cat.id} className="category-card">
              <img src={cat.imagePreview || cat.image} alt={cat.name} />
              <div className="category-info">
                <p>{cat.name}</p>
                <div className="card-actions">
                  <button className="btn-view" onClick={() => setViewCategory(cat)}>
                    View
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="no-data">No categories found.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            ◀ Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`page-number ${currentPage === i + 1 ? "active" : ""}`}
              onClick={() => handlePageChange(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="page-btn"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next ▶
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Add Category</h3>
            <form onSubmit={handleSubmit}>
              <label>Category Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} />

              <label>Category Image</label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              {image && <img src={URL.createObjectURL(image)} alt="preview" className="preview-img" />}

              <div className="modal-actions">
                <button type="submit" className="btn-add">
                  Save
                </button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setShowModal(false);
                    setName("");
                    setDescription("");
                    setImage(null);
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

export default Categories;
