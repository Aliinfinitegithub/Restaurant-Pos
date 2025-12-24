import React, { useState, useEffect } from "react";
import { FiEdit2, FiTrash2, FiSearch, FiPlus } from "react-icons/fi";
import axios from "axios";
import "./PaymentMethods.css";

const API_URL = "https://localhost:7088/api/PaymentMethods";

const PaymentMethods = () => {
  const [methods, setMethods] = useState([]);
  const [methodName, setMethodName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [editIndex, setEditIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const methodsPerPage = 5;

  // Fetch all payment methods from API
  const fetchMethods = async () => {
    try {
      const res = await axios.get(API_URL);
      setMethods(res.data);
    } catch (error) {
      console.error("Failed to fetch payment methods:", error);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  // Add or Update Payment Method
  const handleAddMethod = async (e) => {
    e.preventDefault();
    if (!methodName.trim()) return;

    try {
      if (editIndex !== null) {
        const id = methods[editIndex].id;
        await axios.put(`${API_URL}/${id}`, { id, name: methodName.trim() });
        setMethods((prev) =>
          prev.map((m) => (m.id === id ? { ...m, name: methodName.trim() } : m))
        );
        setEditIndex(null);
      } else {
        const res = await axios.post(API_URL, { name: methodName.trim() });
        setMethods([...methods, res.data]);
      }
      setMethodName("");
    } catch (error) {
      console.error("Failed to save payment method:", error);
    }
  };

  // Edit Payment Method
  const handleEdit = (index) => {
    setMethodName(methods[index].name);
    setEditIndex(index);
  };

  // Delete Payment Method
  const handleDelete = async (index) => {
    if (window.confirm("Are you sure you want to delete this payment method?")) {
      try {
        const id = methods[index].id;
        await axios.delete(`${API_URL}/${id}`);
        setMethods((prev) => prev.filter((_, i) => i !== index));
      } catch (error) {
        console.error("Failed to delete payment method:", error);
      }
    }
  };

  // Sorting
  const handleSort = () => {
    const sorted = [...methods].sort((a, b) => {
      if (sortOrder === "asc") return a.name.localeCompare(b.name);
      return b.name.localeCompare(a.name);
    });
    setMethods(sorted);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  // Filter by search
  const filteredMethods = methods.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination Logic
  const indexOfLast = currentPage * methodsPerPage;
  const indexOfFirst = indexOfLast - methodsPerPage;
  const currentMethods = filteredMethods.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredMethods.length / methodsPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredMethods, totalPages, currentPage]);

  return (
    <div className="services-tables-container">
      <div className="services-header">
        <h2>Payment Methods</h2>
        <div className="search-sort">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search methods..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={handleSort} className="sort-btn">
            Sort {sortOrder === "asc" ? "▲" : "▼"}
          </button>
        </div>
      </div>

      <form onSubmit={handleAddMethod} className="add-form">
        <input
          type="text"
          placeholder="Enter payment method name"
          value={methodName}
          onChange={(e) => setMethodName(e.target.value)}
        />
        <button type="submit" className="add-btn">
          <FiPlus /> {editIndex !== null ? "Update Method" : "Add Method"}
        </button>
      </form>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Method Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentMethods.length > 0 ? (
              currentMethods.map((m, index) => (
                <tr key={m.id}>
                  <td>{indexOfFirst + index + 1}</td>
                  <td>{m.name}</td>
                  <td className="actions">
                    <button className="edit-btn" onClick={() => handleEdit(indexOfFirst + index)}>
                      <FiEdit2 />
                    </button>
                    <button className="delete-btn" onClick={() => handleDelete(indexOfFirst + index)}>
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="no-data">
                  No payment methods found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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

export default PaymentMethods;
