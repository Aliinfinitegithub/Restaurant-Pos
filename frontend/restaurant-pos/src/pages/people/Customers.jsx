import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Customers.css";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewCustomer, setViewCustomer] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const API_URL = "https://localhost:7088/api/customer"; // Change if different

  // ======== FETCH CUSTOMERS ========
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(API_URL);
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // ======== RESET FORM ========
  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setViewCustomer(null);
  };

  // ======== ADD CUSTOMER ========
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return alert("Name is required!");

    const newCustomer = { name, email, phone, address };
    try {
      const response = await axios.post(API_URL, newCustomer);
      setCustomers([response.data, ...customers]);
      resetForm();
      setShowModal(false);
      setCurrentPage(1);
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Failed to add customer.");
    }
  };

  // ======== UPDATE CUSTOMER ========
  const handleSaveView = async () => {
    if (!viewCustomer.name) return alert("Name is required!");
    try {
      await axios.put(`${API_URL}/${viewCustomer.id}`, viewCustomer);
      setCustomers((prev) =>
        prev.map((c) => (c.id === viewCustomer.id ? { ...c, ...viewCustomer } : c))
      );
      setViewCustomer(null);
    } catch (error) {
      console.error("Error updating customer:", error);
      alert("Failed to update customer.");
    }
  };

  // ======== DELETE CUSTOMER ========
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      if (viewCustomer?.id === id) setViewCustomer(null);
    } catch (error) {
      console.error("Error deleting customer:", error);
      alert("Failed to delete customer.");
    }
  };

  // ======== SEARCH + SORT ========
  const filtered = customers
    .filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
      (c.phone && c.phone.includes(search))
    )
    .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  // ======== PAGINATION ========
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
  }, [filtered.length]); // eslint-disable-line

  return (
    <div className="customers-container">
      <div className="top-bar">
        <h2>Customers</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search customers..."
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

          <button className="btn-add" onClick={() => setShowModal(true)}>+ Add Customer</button>
        </div>
      </div>

      <table className="customer-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {displayed.length ? (
            displayed.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.address}</td>
                <td>
                  <button className="btn-view" onClick={() => setViewCustomer(c)}>View</button>
                  <button className="btn-delete" onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="no-data">No customers found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>◀ Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`page-number ${currentPage === i + 1 ? "active" : ""}`}
              onClick={() => handlePageChange(i + 1)}
            >{i + 1}</button>
          ))}
          <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Next ▶</button>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>{viewCustomer ? "Edit Customer" : "Add Customer"}</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
              <input type="text" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <textarea placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
              <div className="modal-actions">
                <button type="submit" className="btn-add">Save</button>
                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Customer Modal when viewing */}
      {viewCustomer && !showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Edit Customer</h3>
            <form onSubmit={(e) => { e.preventDefault(); handleSaveView(); }}>
              <input type="text" placeholder="Name" value={viewCustomer.name} onChange={(e) => setViewCustomer(v => ({ ...v, name: e.target.value }))} />
              <input type="text" placeholder="Email" value={viewCustomer.email} onChange={(e) => setViewCustomer(v => ({ ...v, email: e.target.value }))} />
              <input type="text" placeholder="Phone" value={viewCustomer.phone} onChange={(e) => setViewCustomer(v => ({ ...v, phone: e.target.value }))} />
              <textarea placeholder="Address" value={viewCustomer.address} onChange={(e) => setViewCustomer(v => ({ ...v, address: e.target.value }))} />
              <div className="modal-actions">
                <button type="submit" className="btn-save">Save</button>
                <button type="button" className="btn-cancel" onClick={() => setViewCustomer(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
