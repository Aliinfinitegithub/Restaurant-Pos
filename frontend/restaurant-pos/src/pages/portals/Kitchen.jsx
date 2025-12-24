import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Kitchen.css";

const ORDERS_URL = "https://localhost:7088/api/orders";
const CHEFS_URL = "https://localhost:7088/api/chefs"; // ✔ only chef users
const TABLES_URL = "https://localhost:7088/api/ServiceTables";
const MODIFIERS_URL = "https://localhost:7088/api/modifiers";

const Kitchen = () => {
  const [orders, setOrders] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [tables, setTables] = useState([]);
  const [modifiers, setModifiers] = useState([]);

  const [selectedChefs, setSelectedChefs] = useState({});
  const [selectedTables, setSelectedTables] = useState({});
  const [selectedModifiers, setSelectedModifiers] = useState({});

  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(ORDERS_URL);
      setOrders(res.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchChefs = async () => {
    try {
      const res = await axios.get(CHEFS_URL);
      setChefs(res.data); // ✔ Already filtered (only chef-role users)
    } catch (error) {
      console.error("Error fetching chefs:", error);
    }
  };

  const fetchTables = async () => {
    try {
      const res = await axios.get(TABLES_URL);
      setTables(res.data);
    } catch (error) {
      console.error("Error fetching tables:", error);
    }
  };

  const fetchModifiersList = async () => {
    try {
      const res = await axios.get(MODIFIERS_URL);
      setModifiers(res.data);
    } catch (error) {
      console.error("Error fetching modifiers:", error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchChefs();
    fetchTables();
    fetchModifiersList();

    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchOrders();
        fetchChefs();        // ✔ keeps chefs updated
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const handleChefSelect = (orderId, chefId) => {
    setSelectedChefs((prev) => ({ ...prev, [orderId]: chefId }));
  };

  const handleTableSelect = (orderId, tableId) => {
    setSelectedTables((prev) => ({ ...prev, [orderId]: tableId }));
  };

  const handleModifierSelect = (orderId, modifierId) => {
    setSelectedModifiers((prev) => {
      const existing = prev[orderId] || [];
      if (existing.includes(modifierId)) {
        return { ...prev, [orderId]: existing.filter((id) => id !== modifierId) };
      }
      return { ...prev, [orderId]: [...existing, modifierId] };
    });
  };

  const assignOrderDetails = async (orderId) => {
    const data = {
      chefId: selectedChefs[orderId] || null,
      tableId: selectedTables[orderId] || null,
      modifierIds: selectedModifiers[orderId] || [],
    };

    try {
      await axios.put(`${ORDERS_URL}/assign/${orderId}`, data);
      fetchOrders();
      alert("Details assigned!");
    } catch (err) {
      console.error(err);
    }
  };

  const markAsCompleted = async (orderId) => {
    try {
      await axios.put(`${ORDERS_URL}/complete/${orderId}`);
      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="kitchen-container">
      <div className="kitchen-header">
        <h2>Kitchen Dashboard</h2>
        <label className="refresh-toggle">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={() => setAutoRefresh(!autoRefresh)}
          />
          Auto Refresh
        </label>
      </div>

      <div className="orders-grid">
        {orders.length === 0 ? (
          <p className="no-orders">No orders available.</p>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <h4>Order #{order.id}</h4>
                <p className={`status ${order.status.toLowerCase()}`}>
                  {order.status}
                </p>
              </div>

              <div className="order-items">
                <ul>
                  {order.items?.map((item, i) => (
                    <li key={i}>{item.productName} — {item.quantity}</li>
                  ))}
                </ul>
              </div>

              {/* ✔ CHEF DROPDOWN */}
              <select
                className="dropdown"
                value={selectedChefs[order.id] || ""}
                onChange={(e) => handleChefSelect(order.id, e.target.value)}
              >
                <option value="">Select Chef</option>
                {chefs.map((chef) => (
                  <option key={chef.id} value={chef.id}>{chef.name}</option>
                ))}
              </select>

              {/* TABLE SELECT */}
              <select
                className="dropdown"
                value={selectedTables[order.id] || ""}
                onChange={(e) => handleTableSelect(order.id, e.target.value)}
              >
                <option value="">Select Table</option>
                {tables.map((tbl) => (
                  <option key={tbl.id} value={tbl.id}>{tbl.name} — {tbl.status}</option>
                ))}
              </select>

              <div className="modifier-box">
                <p className="modifier-title">Modifiers:</p>
                <div className="modifier-list">
                  {modifiers.map((mod) => (
                    <label key={mod.id} className="modifier-item">
                      <input
                        type="checkbox"
                        checked={(selectedModifiers[order.id] || []).includes(mod.id)}
                        onChange={() => handleModifierSelect(order.id, mod.id)}
                      />
                      {mod.title}
                    </label>
                  ))}
                </div>
              </div>

              {selectedModifiers[order.id]?.length > 0 && (
                <div className="modifier-tags">
                  {selectedModifiers[order.id].map((id) => {
                    const mod = modifiers.find((m) => m.id === id);
                    return <span key={id} className="tag">{mod?.title}</span>;
                  })}
                </div>
              )}

              <button className="assign-btn" onClick={() => assignOrderDetails(order.id)}>Save Details</button>
              <button className="complete-btn" onClick={() => markAsCompleted(order.id)}>Complete Order</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Kitchen;
