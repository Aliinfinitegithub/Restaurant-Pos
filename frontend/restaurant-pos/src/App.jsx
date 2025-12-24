import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

// Dashboard
import Dashboard from "./components/Deshboard";

// Food Pages
import Categories from "./pages/foods/Categories";
import FoodItems from "./pages/foods/FoodItems";
import Modifiers from "./pages/foods/Modifiers";
import Ingredients from "./pages/foods/Ingredients";

// Expense Pages
import ExpenseType from "./pages/expenses/ExpenseType";
import Expenses from "./pages/expenses/Expenses";

// People Pages
import Users from "./pages/people/Users";
import UserRoles from "./pages/people/UserRoles";
import Customers from "./pages/people/Customers";

// Advanced Pages
import Languages from "./pages/advance/Languages";
import ImportExport from "./pages/advance/ImportExport";
import ServicesTables from "./pages/advance/ServicesTables";
import PaymentMethods from "./pages/advance/PaymentMethods";
import PickupPoints from "./pages/advance/PickupPoints";
import Backup from "./pages/advance/Backup";
import Settings from "./pages/advance/Settings";

// Portals
import Pos from "./pages/portals/Pos";

import Kitchen from "./pages/portals/Kitchen";
import Sales from "./pages/portals/Sales"; // ✅ Import Sales.jsx

import "./App.css";

function App() {
  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Header />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Food */}
            <Route path="/categories" element={<Categories />} />
            <Route path="/fooditems" element={<FoodItems />} />
            <Route path="/modifiers" element={<Modifiers />} />
            <Route path="/ingredients" element={<Ingredients />} />

            {/* Expense */}
            <Route path="/expensetype" element={<ExpenseType />} />
            <Route path="/expenses" element={<Expenses />} />

            {/* People */}
            <Route path="/users" element={<Users />} />
            <Route path="/userroles" element={<UserRoles />} />
            <Route path="/customers" element={<Customers />} />

            {/* Advanced */}
            <Route path="/languages" element={<Languages />} />
            <Route path="/importexport" element={<ImportExport />} />
            <Route path="/servicestables" element={<ServicesTables />} />
            <Route path="/paymentmethods" element={<PaymentMethods />} />
            <Route path="/pickuppoints" element={<PickupPoints />} />
            <Route path="/backup" element={<Backup />} />
            <Route path="/settings" element={<Settings />} />

            {/* Portals */}
            <Route path="/pos" element={<Pos />} />
            <Route path="/kitchen" element={<Kitchen />} />
            <Route path="/sales" element={<Sales />} /> {/* ✅ Added Sales route */}
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
