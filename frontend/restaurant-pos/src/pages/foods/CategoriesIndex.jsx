import React from "react";
import "./Categories.css";

const demoCategories = [
  {
    id: 1,
    name: "Beverages",
    image: "https://via.placeholder.com/60x60?text=B",
  },
  {
    id: 2,
    name: "Snacks",
    image: "https://via.placeholder.com/60x60?text=S",
  },
  {
    id: 3,
    name: "Desserts",
    image: "https://via.placeholder.com/60x60?text=D",
  },
];

const CategoriesIndex = () => (
  <div className="pc-container">
    <div className="pc-content">
      <div className="breadcrumb" style={{ marginBottom: "24px" }}>
        <h5>Categories / List</h5>
        <p>View your product categories below.</p>
      </div>
      <div className="card">
        <div className="card-header">
          <h5>Categories</h5>
        </div>
        <div className="card-body">
          <table style={{ width: "100%" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Image</th>
                <th style={{ textAlign: "left" }}>Name</th>
              </tr>
            </thead>
            <tbody>
              {demoCategories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <img
                      src={cat.image}
                      alt={cat.name}
                      style={{
                        width: 44,
                        height: 44,
                        objectFit: "cover",
                        borderRadius: 12,
                        background: "#f3f4f6",
                        border: "1px solid #e5e7eb",
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: 500 }}>{cat.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

export default CategoriesIndex;
