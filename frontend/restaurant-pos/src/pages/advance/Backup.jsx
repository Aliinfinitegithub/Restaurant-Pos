import React, { useState } from "react";
import "./Backup.css";
import { FaDatabase, FaRedo, FaTrashAlt, FaDownload } from "react-icons/fa";

const Backup = () => {
  const [backups, setBackups] = useState([
    { id: 1, name: "backup_2025_10_24.zip", date: "2025-10-24 10:00 AM" },
    { id: 2, name: "backup_2025_10_22.zip", date: "2025-10-22 3:45 PM" },
  ]);

  const generateBackup = () => {
    const newBackup = {
      id: Date.now(),
      name: `backup_${new Date().toISOString().slice(0, 10)}.zip`,
      date: new Date().toLocaleString(),
    };
    setBackups([newBackup, ...backups]);
    alert("✅ Database backup generated successfully!");
  };

  const restoreBackup = (id) => {
    const backup = backups.find((b) => b.id === id);
    alert(`🔄 Restoring from ${backup.name}...`);
  };

  const deleteBackup = (id) => {
    if (window.confirm("Are you sure you want to delete this backup?")) {
      setBackups(backups.filter((b) => b.id !== id));
      alert("🗑️ Backup deleted successfully!");
    }
  };

  const downloadBackup = (name) => {
    alert(`⬇️ Downloading ${name}...`);
  };

  return (
    <div className="backup-container">
      <div className="backup-header">
        <div className="header-left">
          <FaDatabase className="backup-icon" />
          <h2>Database Backup Manager</h2>
        </div>
        <button className="generate-btn" onClick={generateBackup}>
          Generate Backup
        </button>
      </div>

      <div className="backup-table">
        <table>
          <thead>
            <tr>
              <th>Backup Name</th>
              <th>Date Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {backups.map((backup) => (
              <tr key={backup.id}>
                <td>{backup.name}</td>
                <td>{backup.date}</td>
                <td className="action-buttons">
                  <button
                    className="restore-btn"
                    onClick={() => restoreBackup(backup.id)}
                  >
                    <FaRedo /> Restore
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteBackup(backup.id)}
                  >
                    <FaTrashAlt /> Delete
                  </button>
                  <button
                    className="download-btn"
                    onClick={() => downloadBackup(backup.name)}
                  >
                    <FaDownload /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Backup;
