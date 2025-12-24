import React, { useState, useEffect } from "react";
import { FiEdit2, FiTrash2, FiSearch, FiPlus } from "react-icons/fi";
import "./PickupPoints.css";

const PickupPoints = () => {
  const [pickupPoints, setPickupPoints] = useState([]);
  const [placeTitle, setPlaceTitle] = useState("");
  const [personName, setPersonName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [editIndex, setEditIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Add or Update Pickup Point
  const handleAddPickupPoint = (e) => {
    e.preventDefault();
    if (!placeTitle.trim() || !personName.trim() || !phone.trim() || !address.trim())
      return alert("Please fill all fields");

    const newPoint = { placeTitle, personName, phone, address };

    if (editIndex !== null) {
      const updated = [...pickupPoints];
      updated[editIndex] = newPoint;
      setPickupPoints(updated);
      setEditIndex(null);
    } else {
      setPickupPoints([...pickupPoints, newPoint]);
    }

    setPlaceTitle("");
    setPersonName("");
    setPhone("");
    setAddress("");
  };

  // Edit Pickup Point
  const handleEdit = (index) => {
    const point = pickupPoints[index];
    setPlaceTitle(point.placeTitle);
    setPersonName(point.personName);
    setPhone(point.phone);
    setAddress(point.address);
    setEditIndex(index);
  };

  // Delete Pickup Point
  const handleDelete = (index) => {
    if (window.confirm("Are you sure you want to delete this pickup point?")) {
      setPickupPoints(pickupPoints.filter((_, i) => i !== index));
    }
  };

  // Sorting
  const handleSort = () => {
    const sorted = [...pickupPoints].sort((a, b) => {
      if (sortOrder === "asc") return a.placeTitle.localeCompare(b.placeTitle);
      return b.placeTitle.localeCompare(a.placeTitle);
    });
    setPickupPoints(sorted);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  // Filter
  const filteredPoints = pickupPoints.filter(
    (p) =>
      p.placeTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.personName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm)
  );

  // Pagination
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentPoints = filteredPoints.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPoints.length / itemsPerPage);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredPoints, totalPages, currentPage]);

  return (
    <div className="pickup-points-container">
      <div className="pickup-header">
        <h2>Pickup Points</h2>
        <div className="search-sort">
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search pickup points..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={handleSort} className="sort-btn">
            Sort {sortOrder === "asc" ? "▲" : "▼"}
          </button>
        </div>
      </div>

      {/* Add Form */}
      <form onSubmit={handleAddPickupPoint} className="add-form">
        <input
          type="text"
          placeholder="Place Title"
          value={placeTitle}
          onChange={(e) => setPlaceTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Person Name"
          value={personName}
          onChange={(e) => setPersonName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          type="text"
          placeholder="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button type="submit" className="add-btn">
          <FiPlus /> {editIndex !== null ? "Update" : "Add"} Pickup Point
        </button>
      </form>

      {/* Table List */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Place Title</th>
              <th>Person Name</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentPoints.length > 0 ? (
              currentPoints.map((p, index) => (
                <tr key={index}>
                  <td>{indexOfFirst + index + 1}</td>
                  <td>{p.placeTitle}</td>
                  <td>{p.personName}</td>
                  <td>{p.phone}</td>
                  <td>{p.address}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(indexOfFirst + index)}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(indexOfFirst + index)}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-data">
                  No pickup points found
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

export default PickupPoints;
