import React, { useState, useEffect } from "react";
import axios from "axios";


const ORDERS_URL = "https://localhost:7088/api/orders";
const CHEFS_URL = "https://localhost:7088/api/chefs";
const TABLES_URL = "https://localhost:7088/api/ServiceTables";

const Sales = () => {
  const [orders, setOrders] = useState([]);
  const [chefs, setChefs] = useState([]);
  const [tables, setTables] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch chefs
  const fetchChefs = async () => {
    try {
      const res = await axios.get(CHEFS_URL);
      setChefs(res.data);
    } catch (err) {
      console.error("Error fetching chefs:", err);
    }
  };

  // Fetch tables
  const fetchTables = async () => {
    try {
      const res = await axios.get(TABLES_URL);
      setTables(res.data);
    } catch (err) {
      console.error("Error fetching tables:", err);
    }
  };

  // Fetch orders and map chef/table names
  const fetchOrders = async () => {
    try {
      const res = await axios.get(ORDERS_URL);
      const mappedOrders = res.data.map((order) => ({
        ...order,
        chefName: chefs.find(c => c.id === order.chefId)?.name || "-",
        tableNumber: tables.find(t => t.id === order.tableId)?.name || "-"
      }));
      setOrders(mappedOrders);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  // Auto-refresh and initial load
  useEffect(() => {
    const loadData = async () => {
      await fetchChefs();
      await fetchTables();
      await fetchOrders();
    };
    loadData();

    if (autoRefresh) {
      const interval = setInterval(loadData, 3000); // refresh every 3s
      return () => clearInterval(interval);
    }
  }, [autoRefresh, chefs.length, tables.length]);

  return (
    <div className="sales-container p-4">
      <div className="sales-header mb-4 flex justify-between items-center">
        <h2 className="text-2xl font-bold">Sales Orders</h2>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={() => setAutoRefresh(!autoRefresh)}
          />
          Auto Refresh
        </label>
      </div>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-2 py-1">Order ID</th>
              <th className="border px-2 py-1">Customer</th>
              <th className="border px-2 py-1">Table</th>
              <th className="border px-2 py-1">Type</th>
              <th className="border px-2 py-1">Total</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Chef</th>
              <th className="border px-2 py-1">Items</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="border px-2 py-1">{order.id}</td>
                <td className="border px-2 py-1">{order.customerName}</td>
                <td className="border px-2 py-1">{order.tableNumber}</td>
                <td className="border px-2 py-1">{order.orderType}</td>
                <td className="border px-2 py-1">${order.total.toFixed(2)}</td>
                <td className="border px-2 py-1">{order.status}</td>
                <td className="border px-2 py-1">{order.chefName}</td>
                <td className="border px-2 py-1">
                  {order.orderItems.map((item) => (
                    <div key={item.id}>
                      {item.productName} x {item.quantity}
                    </div>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Sales;
