// src/components/ServicesTables.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiEdit2, FiTrash2, FiSearch, FiPlus } from "react-icons/fi";
import "./ServicesTables.css";

const API_URL = "https://localhost:7088/api/ServiceTables";

const ServicesTables = () => {
  const [tables, setTables] = useState([]);
  const [tableName, setTableName] = useState(""); // Table name
  const [status, setStatus] = useState("Available"); // Default status
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const tablesPerPage = 5;

  // Fetch all tables from backend
  const fetchTables = async () => {
    try {
      const response = await axios.get(API_URL);
      setTables(response.data);
    } catch (error) {
      console.error("Error fetching tables:", error);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // Add or Update Table
  const handleAddOrUpdateTable = async (e) => {
    e.preventDefault();
    if (!tableName.trim()) return;

    const payload = {
      name: tableName.trim(),
      status: status,
    };

    try {
      if (editId) {
        // Update
        await axios.put(`${API_URL}/${editId}`, { ...payload, id: editId });
        setEditId(null);
      } else {
        // Add new
        await axios.post(API_URL, payload);
      }
      setTableName("");
      setStatus("Available");
      fetchTables();
    } catch (error) {
      console.error("Error saving table:", error);
    }
  };

  // Edit table
  const handleEdit = (table) => {
    setTableName(table.name);
    setStatus(table.status);
    setEditId(table.id);
  };

  // Delete table
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this service table?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchTables();
      } catch (error) {
        console.error("Error deleting table:", error);
      }
    }
  };

  // Sort tables by name
  const handleSort = () => {
    const sorted = [...tables].sort((a, b) => {
      return sortOrder === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    });
    setTables(sorted);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  // Filter tables by search
  const filteredTables = tables.filter((t) =>
    t.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const indexOfLast = currentPage * tablesPerPage;
  const indexOfFirst = indexOfLast - tablesPerPage;
  const currentTables = filteredTables.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTables.length / tablesPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
  }, [filteredTables, totalPages, currentPage]);

  return (
    <div className="services-tables-container">
      <div className="services-header">
        <h2>Service Tables</h2>
        <div className="search-sort">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search table name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={handleSort} className="sort-btn">
            Sort {sortOrder === "asc" ? "▲" : "▼"}
          </button>
        </div>
      </div>

      {/* Add / Update Form */}
      <form onSubmit={handleAddOrUpdateTable} className="add-form">
        <input
          type="text"
          placeholder="Enter table name"
          value={tableName}
          onChange={(e) => setTableName(e.target.value)}
          required
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
        </select>
        <button type="submit" className="add-btn">
          <FiPlus /> {editId ? "Update Table" : "Add Table"}
        </button>
      </form>

      {/* Table List */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Table Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentTables.length > 0 ? (
              currentTables.map((t, index) => (
                <tr key={t.id}>
                  <td>{indexOfFirst + index + 1}</td>
                  <td>{t.name}</td>
                  <td>{t.status}</td>
                  <td className="actions">
                    <button className="edit-btn" onClick={() => handleEdit(t)}>
                      <FiEdit2 />
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(t.id)}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-data">
                  No service tables found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={currentPage === i + 1 ? "active" : ""}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ServicesTables;
