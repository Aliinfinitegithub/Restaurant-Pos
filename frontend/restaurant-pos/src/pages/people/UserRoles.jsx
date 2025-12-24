import React, { useState, useEffect } from "react";
import axios from "axios";
import "./UserRoles.css";

const UserRoles = ({ onRolesChange }) => {
  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewRole, setViewRole] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [rolePermissions, setRolePermissions] = useState([]);
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const API_BASE_URL = "https://localhost:7088/api";

  const permissionsSections = {
    Dashboard: ["Dashboard access"],
    Sales: ["Manage sales", "Remove sale order"],
    Portal: ["Portal area", "POS portal", "Allow to process billing in POS portal", "Kitchen portal"],
    Food: ["Food area", "Manage food category", "Manage food items", "Manage modifiers", "Manage ingredients"],
    Expense: ["Expense area", "Manage expense types", "Manage expenses"],
    People: ["People area", "Manage users", "Manage user roles", "Manage customers roles"],
    Reports: ["Reports area", "Overall report", "Tax report", "Expense report", "Stock alerts"],
    Advance: ["Advance area", "Import and exports", "Manage service tables", "Manage payment methods", "Manage pickup points", "Database backup", "Manage Languages"],
    Configuration: ["Configuration area", "General configuration", "Appearance configuration", "Localization configuration", "Outgoing mail configuration", "Currency configuration", "Authentication configuration", "Captcha configuration", "Printer configuration"]
  };

  // ==================== Fetch Roles ====================
  const fetchRoles = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/roles`, { withCredentials: true });
      const rolesWithPermissions = res.data.map(r => ({
        id: r.id,
        name: r.name || r.roleName,
        permissions: r.permissions || []
      }));
      setRoles(rolesWithPermissions);

      // Propagate changes to parent (like Users.jsx)
      if (onRolesChange) onRolesChange(rolesWithPermissions);

    } catch (err) {
      console.error("Error fetching roles:", err);
      alert("Failed to fetch roles from backend.");
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // ==================== Form Helpers ====================
  const resetForm = () => {
    setRoleName("");
    setRolePermissions([]);
    setViewRole(null);
  };

  // ==================== Add Role ====================
  const handleAddRole = async (e) => {
    e.preventDefault();
    if (!roleName.trim()) return alert("Role name is required!");
    try {
      const payload = { name: roleName.trim(), permissions: rolePermissions };
      const res = await axios.post(`${API_BASE_URL}/roles`, payload, { withCredentials: true });
      const newRoles = [res.data, ...roles];
      setRoles(newRoles);
      if (onRolesChange) onRolesChange(newRoles); // propagate to Users.jsx
      resetForm();
      setShowModal(false);
      setCurrentPage(1);
    } catch (err) {
      console.error("Error creating role:", err);
      alert("Failed to create role.");
    }
  };

  // ==================== Update Role ====================
  const handleUpdateRole = async () => {
    if (!viewRole.name.trim()) return alert("Role name is required!");
    try {
      const payload = { name: viewRole.name.trim(), permissions: viewRole.permissions || [] };
      await axios.put(`${API_BASE_URL}/roles/${viewRole.id}`, payload, { withCredentials: true });

      const updatedRoles = roles.map(r => r.id === viewRole.id ? { ...r, ...payload } : r);
      setRoles(updatedRoles);

      // Propagate updated roles to parent (Users.jsx)
      if (onRolesChange) onRolesChange(updatedRoles);

      setViewRole(null);
    } catch (err) {
      console.error("Error updating role:", err);
      alert("Failed to update role.");
    }
  };

  // ==================== Delete Role ====================
  const handleDeleteRole = async (id) => {
    if (!window.confirm("Are you sure you want to delete this role?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/roles/${id}`, { withCredentials: true });
      const updatedRoles = roles.filter(r => r.id !== id);
      setRoles(updatedRoles);

      // Propagate deletion to parent
      if (onRolesChange) onRolesChange(updatedRoles);

      if (viewRole?.id === id) setViewRole(null);
    } catch (err) {
      console.error("Error deleting role:", err);
      alert("Failed to delete role.");
    }
  };

  // ==================== Permissions Helpers ====================
  const togglePermissions = (sectionPerms, checked, isView = false) => {
    const updateFn = isView
      ? (prev) => ({ ...prev, permissions: checked ? Array.from(new Set([...(prev.permissions || []), ...sectionPerms])) : (prev.permissions || []).filter(p => !sectionPerms.includes(p)) })
      : (prev) => checked ? Array.from(new Set([...prev, ...sectionPerms])) : prev.filter(p => !sectionPerms.includes(p));

    if (isView) setViewRole(updateFn);
    else setRolePermissions(updateFn(rolePermissions));
  };

  const isSectionChecked = (sectionPerms, isView = false) => {
    const perms = isView ? (viewRole?.permissions || []) : rolePermissions;
    return sectionPerms.every(p => perms.includes(p));
  };

  // ==================== Filter + Sort + Pagination ====================
  const filteredRoles = roles
    .filter(r => r.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedRoles = filteredRoles.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ==================== Modal Render ====================
  const renderViewModal = () => {
    if (!viewRole) return null;
    return (
      <div className="modal-backdrop">
        <div className="modal">
          <h3>Edit Role</h3>
          <form onSubmit={e => { e.preventDefault(); handleUpdateRole(); }}>
            <input
              type="text"
              placeholder="Role Name"
              value={viewRole.name}
              onChange={e => setViewRole(v => ({ ...v, name: e.target.value }))}
            />
            <div className="permissions-list">
              {Object.entries(permissionsSections).map(([section, perms]) => (
                <div key={section} className="permission-section-wrapper">
                  <div className="permission-section-header">
                    <label>
                      <input
                        type="checkbox"
                        checked={isSectionChecked(perms, true)}
                        onChange={e => togglePermissions(perms, e.target.checked, true)}
                      />
                      <strong>{section}</strong>
                    </label>
                  </div>
                  <div className="permission-items">
                    {perms.map(perm => (
                      <label key={perm}>
                        <input
                          type="checkbox"
                          checked={(viewRole.permissions || []).includes(perm)}
                          onChange={e => {
                            const checked = e.target.checked;
                            setViewRole(v => ({
                              ...v,
                              permissions: checked
                                ? Array.from(new Set([...(v.permissions || []), perm]))
                                : (v.permissions || []).filter(p => p !== perm)
                            }));
                          }}
                        />
                        {perm}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button type="submit" className="btn-save">Save</button>
              <button type="button" className="btn-cancel" onClick={() => setViewRole(null)}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // ==================== Main Render ====================
  return (
    <div className="userroles-container">
      <div className="top-bar">
        <h2>User Roles</h2>
        <div className="top-actions">
          <input
            type="text"
            placeholder="Search roles..."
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
          <button className="btn-add" onClick={() => setShowModal(true)}>+ Add Role</button>
        </div>
      </div>

      <table className="role-table">
        <thead>
          <tr>
            <th>Role Name</th>
            <th>Permissions Count</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {displayedRoles.length > 0 ? (
            displayedRoles.map(r => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{(r.permissions || []).length}</td>
                <td>
                  <button className="btn-view" onClick={() => setViewRole(r)}>View/Edit</button>
                  <button className="btn-delete" onClick={() => handleDeleteRole(r.id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} style={{ textAlign: "center" }}>No roles found.</td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>◀ Prev</button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              className={currentPage === i + 1 ? "active" : ""}
              onClick={() => handlePageChange(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Next ▶</button>
        </div>
      )}

      {/* ADD ROLE MODAL */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Add Role</h3>
            <form onSubmit={handleAddRole}>
              <input
                type="text"
                placeholder="Role Name"
                value={roleName}
                onChange={e => setRoleName(e.target.value)}
              />
              <div className="permissions-list">
                {Object.entries(permissionsSections).map(([section, perms]) => (
                  <div key={section} className="permission-section-wrapper">
                    <div className="permission-section-header">
                      <label>
                        <input
                          type="checkbox"
                          checked={isSectionChecked(perms)}
                          onChange={e => togglePermissions(perms, e.target.checked)}
                        />
                        <strong>{section}</strong>
                      </label>
                    </div>
                    <div className="permission-items">
                      {perms.map(perm => (
                        <label key={perm}>
                          <input
                            type="checkbox"
                            checked={rolePermissions.includes(perm)}
                            onChange={e => {
                              const checked = e.target.checked;
                              setRolePermissions(prev =>
                                checked ? Array.from(new Set([...prev, perm])) : prev.filter(p => p !== perm)
                              );
                            }}
                          />
                          {perm}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-save">Save</button>
                <button type="button" className="btn-cancel" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW/EDIT MODAL */}
      {renderViewModal()}
    </div>
  );
};

export default UserRoles;
