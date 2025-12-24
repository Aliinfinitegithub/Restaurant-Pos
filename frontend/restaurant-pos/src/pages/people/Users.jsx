import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "./Users.css";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [rolePermissions, setRolePermissions] = useState([]);
  const [status, setStatus] = useState("Active");

  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const statuses = ["Active", "Nonactive"];
  const API_BASE_URL = "https://localhost:7088/api";

  // ================= Fetch Roles + Users =================
  useEffect(() => {
    const loadData = async () => {
      try {
        // 1️⃣ Fetch roles
        const rolesRes = await axios.get(`${API_BASE_URL}/roles`);
        const roleCache = rolesRes.data.map(r => ({
          id: r.id,
          name: r.name || r.roleName,
          permissions: r.permissions || []
        }));
        setRoles(roleCache);

        // 2️⃣ Fetch users and attach role info
        const usersRes = await axios.get(`${API_BASE_URL}/users`);
        const usersWithRole = usersRes.data.map(u => ({
          ...u,
          role: roleCache.find(r => r.id === u.roleId) || { name: "", permissions: [] }
        }));
        setUsers(usersWithRole);
      } catch (err) {
        console.error("Error fetching roles or users:", err);
        alert("Failed to fetch roles or users. Check backend.");
      }
    };

    loadData();
  }, []);

  // ================= Reactive Role Updates =================
  const handleRolesChange = (updatedRoles) => {
    setRoles(updatedRoles);

    // Update all users with new role permissions
    setUsers(prevUsers =>
      prevUsers.map(u => ({
        ...u,
        role: updatedRoles.find(r => r.id === u.roleId) || { name: "", permissions: [] }
      }))
    );

    // Update permissions preview if currently editing a user
    if (viewUser) {
      const newRole = updatedRoles.find(r => r.id === viewUser.roleId);
      if (newRole) setRolePermissions(newRole.permissions);
    }
  };

  // ================= Reset Form =================
  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setRoleId("");
    setRolePermissions([]);
    setStatus("Active");
    setViewUser(null);
  };

  // ================= Handle Role Change =================
  const handleRoleChange = (id) => {
    setRoleId(id);
    const selectedRole = roles.find((r) => r.id === id);
    setRolePermissions(selectedRole?.permissions || []);
  };

  // ================= Add User =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !roleId || !status) return alert("Please fill all fields");

    const payload = { userName: name, email, password, roleId, status };
    try {
      const res = await axios.post(`${API_BASE_URL}/users`, payload);
      if (res.status === 200 || res.status === 201) {
        const newUser = {
          ...res.data,
          role: roles.find(r => r.id === res.data.roleId) || { name: "", permissions: [] }
        };
        setUsers(prev => [newUser, ...prev]);
        resetForm();
        setShowModal(false);
        setCurrentPage(1);
        alert("User created successfully!");
      }
    } catch (err) {
      console.error("Error adding user:", err);
      alert(err.response?.data?.message || "Failed to add user.");
    }
  };

  // ================= View/Edit User =================
  const handleView = (user) => {
    setViewUser(user);
    setName(user.userName);
    setEmail(user.email);
    setRoleId(user.roleId || "");
    setRolePermissions(user.role?.permissions || []);
    setStatus(user.status);
    setPassword("");
    setShowModal(true);
  };

  const handleSaveView = async (e) => {
    e.preventDefault();
    if (!name || !email || !roleId || !status) return alert("Please fill all fields");

    const payload = { userName: name, email, roleId, status };
    try {
      const res = await axios.put(`${API_BASE_URL}/users/${viewUser.id}`, payload);
      if (res.status === 200) {
        // Refresh users with updated roles
        const refreshedUsers = users.map(u =>
          u.id === viewUser.id
            ? { ...u, ...payload, role: roles.find(r => r.id === payload.roleId) || { name: "", permissions: [] } }
            : u
        );
        setUsers(refreshedUsers);
        resetForm();
        setShowModal(false);
        alert("User updated successfully!");
      }
    } catch (err) {
      console.error("Error updating user:", err);
      alert(err.response?.data?.message || "Failed to update user.");
    }
  };

  // ================= Delete User =================
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      if (viewUser?.id === id) setViewUser(null);
      alert("User deleted successfully!");
    } catch (err) {
      console.error("Error deleting user:", err);
      alert(err.response?.data?.message || "Failed to delete user.");
    }
  };

  // ================= Filter + Sort + Pagination =================
  const filtered = useMemo(() => {
    return users
      .filter(u => {
        const searchValue = search.toLowerCase();
        return (
          (u.userName?.toLowerCase().includes(searchValue)) ||
          (u.email?.toLowerCase().includes(searchValue)) ||
          (u.role?.name?.toLowerCase().includes(searchValue)) ||
          (u.status?.toLowerCase().includes(searchValue))
        );
      })
      .sort((a, b) => sortAsc
        ? (a.userName || "").localeCompare(b.userName || "")
        : (b.userName || "").localeCompare(a.userName || "")
      );
  }, [users, search, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayed = filtered.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    const newTotal = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
    if (currentPage > newTotal) setCurrentPage(newTotal);
  }, [filtered.length]);

  // ================= Render Form =================
  const renderUserForm = () => (
    <form onSubmit={viewUser ? handleSaveView : handleSubmit}>
      <label>Name</label>
      <input type="text" value={name} onChange={e => setName(e.target.value)} />

      <label>Email</label>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} />

      {!viewUser && (
        <>
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </>
      )}

      <label>Role</label>
      <select value={roleId} onChange={e => handleRoleChange(e.target.value)}>
        <option value="">Select Role</option>
        {roles.map(r => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>

      {rolePermissions.length > 0 && (
        <div className="permissions-preview">
          <strong>Permissions:</strong>
          <ul>{rolePermissions.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      )}

      <label>Status</label>
      <select value={status} onChange={e => setStatus(e.target.value)}>
        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <div className="modal-actions">
        <button type="submit" className="btn-add">{viewUser ? "Save" : "Add User"}</button>
        <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
      </div>
    </form>
  );

  return (
    <div className="users-container">
      <div className="top-bar">
        <h2>Users</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
          />
          <select
            value={sortAsc ? "asc" : "desc"}
            onChange={e => { setSortAsc(e.target.value === "asc"); setCurrentPage(1); }}
          >
            <option value="asc">Sort A–Z</option>
            <option value="desc">Sort Z–A</option>
          </select>
          <button className="btn-add" onClick={() => setShowModal(true)}>+ Add User</button>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {displayed.length > 0 ? (
            displayed.map(user => (
              <tr key={user.id}>
                <td>{user.userName}</td>
                <td>{user.email}</td>
                <td>{user.role?.name || ""}</td>
                <td>{user.status}</td>
                <td>
                  <button className="btn-view" onClick={() => handleView(user)}>View</button>
                  <button className="btn-delete" onClick={() => handleDelete(user.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>No users found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>◀ Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} className={`page-number ${currentPage === i + 1 ? "active" : ""}`} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
          ))}
          <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next ▶</button>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>{viewUser ? "Edit User" : "Add User"}</h3>
            {renderUserForm()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
