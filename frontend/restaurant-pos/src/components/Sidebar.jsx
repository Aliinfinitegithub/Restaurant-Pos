import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import feather from "feather-icons";
import "./Sidebar.css";

// Sidebar menu structure
const menuItems = [
  {
    icon: "home",
    title: "", // first section has no title
    items: [
      { name: "Dashboard", icon: "activity", link: "/dashboard" },
      { name: "Sales", icon: "shopping-cart", link: "/sales" },
    ],
  },
  {
    title: "Portals",
    icon: "grid",
    items: [
      { name: "Pos", icon: "monitor", link: "/pos" },
      { name: "Kitchen", icon: "coffee", link: "/kitchen" },
    ],
  },
  {
    title: "People",
    icon: "users",
    items: [
      { name: "Users", icon: "user", link: "/users" },
      { name: "User Roles", icon: "shield", link: "/userroles" },
      { name: "Customers", icon: "users", link: "/customers" },
    ],
  },
  {
    title: "Foods",
    icon: "coffee",
    items: [
      { name: "Categories", icon: "grid", link: "/categories" },
      { name: "Food Items", icon: "box", link: "/fooditems" },
      { name: "Modifiers", icon: "layers", link: "/modifiers" },
      { name: "Ingredients", icon: "droplet", link: "/ingredients" },
    ],
  },
  {
    title: "Expenses",
    icon: "dollar-sign",
    items: [
      { name: "Expense Types", icon: "tag", link: "/expensetype" },
      { name: "Expenses", icon: "file-text", link: "/expenses" },
    ],
  },
  {
    title: "Reports",
    icon: "bar-chart-2",
    items: [
      { name: "Overall Reports", icon: "pie-chart", link: "/reports/overall" },
      { name: "Tax Reports", icon: "percent", link: "/reports/tax" },
      { name: "Expense Reports", icon: "file-text", link: "/reports/expense" },
      { name: "Stock Alerts", icon: "alert-triangle", link: "/reports/stock-alerts" },
    ],
  },
  {
    title: "Advance",
    icon: "settings",
    items: [
      { name: "Import / Export", icon: "upload", link: "/importexport" },
      { name: "Services Tables", icon: "table", link: "/servicestables" },
      { name: "Payment Methods", icon: "credit-card", link: "/paymentmethods" },
      { name: "Pickup Points", icon: "map-pin", link: "/pickuppoints" },
      { name: "Backup", icon: "database", link: "/backup" },
      { name: "Settings", icon: "settings", link: "/settings" },
      { name: "Languages", icon: "globe", link: "/languages" },
    ],
  },
];

const Sidebar = () => {
  useEffect(() => {
    feather.replace();
  }, []);

  return (
    <nav className="pc-sidebar bg-gray-900 text-white min-h-screen">
      <div className="navbar-wrapper flex flex-col h-full">
        {/* ===== Header Logo ===== */}
        <div className="m-header flex items-center py-4 px-6 h-header-height">
          <Link to="/dashboard" className="b-brand flex items-center gap-3">
            <img
              src="./assets/images/logo-white.svg"
              className="img-fluid logo logo-lg"
              alt="POS Logo"
            />
            <img
              src="./assets/images/favicon.svg"
              className="img-fluid logo logo-sm"
              alt="POS Favicon"
            />
          </Link>
        </div>

        {/* ===== Sidebar Menu ===== */}
        <div className="navbar-content flex-1 overflow-y-auto py-2.5">
          <ul className="pc-navbar flex flex-col gap-1">
            {menuItems.map((section, idx) => (
              <React.Fragment key={idx}>
                {/* Section Title */}
                {section.title && (
                  <li className="pc-item pc-caption flex items-center gap-2 px-6 py-2 text-gray-400 uppercase text-xs">
                    <i data-feather={section.icon || "circle"}></i>
                    <span>{section.title}</span>
                  </li>
                )}

                {/* Section Items */}
                {section.items.map((item, i) => (
                  <li className="pc-item" key={i}>
                    <Link
                      to={item.link}
                      className="pc-link flex items-center gap-3 px-6 py-2 hover:bg-gray-800 rounded transition-all"
                    >
                      <span className="pc-micon">
                        <i data-feather={item.icon || "circle"}></i>
                      </span>
                      <span className="pc-mtext">{item.name}</span>
                    </Link>
                  </li>
                ))}
              </React.Fragment>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
