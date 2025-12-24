import React, { useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "./ImportExport.css";

// Example resources data
const defaultDataMap = {
  "Food Items": [
    { Name: "Burger", Price: 120, Category: "Fast Food" },
    { Name: "Pizza", Price: 250, Category: "Fast Food" },
  ],
  Modifiers: [
    { Name: "Extra Cheese", Price: 50 },
    { Name: "Extra Sauce", Price: 20 },
  ],
  Customers: [
    { Name: "John Doe", Phone: "123456789" },
    { Name: "Jane Smith", Phone: "987654321" },
  ],
  Orders: [
    { OrderId: 101, Customer: "John Doe", Total: 300 },
    { OrderId: 102, Customer: "Jane Smith", Total: 450 },
  ],
  Expenses: [
    { Type: "Electricity", Amount: 2000 },
    { Type: "Water", Amount: 500 },
  ],
  "Service Table": [
    { TableNo: 1, Status: "Occupied" },
    { TableNo: 2, Status: "Available" },
  ],
};

const resources = Object.keys(defaultDataMap);
const formats = ["csv", "xlsx", "html"];

const ImportExport = ({ dataMap = defaultDataMap }) => {
  const [importResource, setImportResource] = useState(resources[0]);
  const [importFormat, setImportFormat] = useState(formats[0]);
  const [exportResource, setExportResource] = useState(resources[0]);
  const [exportFormat, setExportFormat] = useState(formats[0]);
  const [importedData, setImportedData] = useState([]);

  // ----------------- Export -----------------
  const handleExport = () => {
    const data = dataMap[exportResource] || [];
    if (!data.length) return alert("No data to export!");
    if (exportFormat === "csv") {
      const csvContent = [
        Object.keys(data[0]).join(","),
        ...data.map((row) => Object.values(row).join(",")),
      ].join("\n");
      saveAs(
        new Blob([csvContent], { type: "text/csv;charset=utf-8;" }),
        `${exportResource}.csv`
      );
    } else if (exportFormat === "xlsx") {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, `${exportResource}.xlsx`);
    } else if (exportFormat === "html") {
      let htmlContent = "<table border='1'><tr>";
      Object.keys(data[0]).forEach((key) => (htmlContent += `<th>${key}</th>`));
      htmlContent += "</tr>";
      data.forEach((row) => {
        htmlContent += "<tr>";
        Object.values(row).forEach((val) => (htmlContent += `<td>${val}</td>`));
        htmlContent += "</tr>";
      });
      htmlContent += "</table>";
      saveAs(
        new Blob([htmlContent], { type: "text/html;charset=utf-8;" }),
        `${exportResource}.html`
      );
    }
  };

  // ----------------- Import -----------------
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    const ext = file.name.split(".").pop().toLowerCase();

    reader.onload = (evt) => {
      const bstr = evt.target.result;
      if (ext === "csv") {
        const lines = bstr.split("\n");
        const keys = lines[0].split(",");
        const rows = lines.slice(1).map((line) => {
          const values = line.split(",");
          return keys.reduce((obj, key, idx) => {
            obj[key] = values[idx];
            return obj;
          }, {});
        });
        setImportedData(rows);
      } else if (ext === "xlsx" || ext === "xls") {
        const wb = XLSX.read(bstr, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        setImportedData(XLSX.utils.sheet_to_json(ws));
      } else {
        alert("Unsupported file format!");
      }
    };

    if (ext === "csv") reader.readAsText(file);
    else reader.readAsBinaryString(file);
  };

  return (
    <div className="import-export-container">
      <h2>Import / Export Resources</h2>

      {/* ---------- Import Section ---------- */}
      <div className="section import-section">
        <h3>Import Resources</h3>
        <div className="resource-selector">
          <label>Resource:</label>
          <select value={importResource} onChange={(e) => setImportResource(e.target.value)}>
            {resources.map((res) => (
              <option key={res} value={res}>
                {res}
              </option>
            ))}
          </select>
          <label>Format:</label>
          <select value={importFormat} onChange={(e) => setImportFormat(e.target.value)}>
            {formats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        <label htmlFor="file-input" className="import-btn">
          Select File
        </label>
        <input
          type="file"
          id="file-input"
          accept=".csv,.xlsx,.xls"
          onChange={handleImport}
          style={{ display: "none" }}
        />
        {importedData.length > 0 && (
          <div className="import-preview">
            <h4>Preview Imported Data:</h4>
            <table>
              <thead>
                <tr>
                  {Object.keys(importedData[0]).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {importedData.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val, idx) => (
                      <td key={idx}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---------- Export Section ---------- */}
      <div className="section export-section">
        <h3>Export Resources</h3>
        <div className="resource-selector">
          <label>Resource:</label>
          <select value={exportResource} onChange={(e) => setExportResource(e.target.value)}>
            {resources.map((res) => (
              <option key={res} value={res}>
                {res}
              </option>
            ))}
          </select>
          <label>Format:</label>
          <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
            {formats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        <button className="export-btn" onClick={handleExport}>
          Export
        </button>
      </div>
    </div>
  );
};

export default ImportExport;
