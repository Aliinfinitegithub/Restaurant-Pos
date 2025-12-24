import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./i18n"; // ✅ Make sure this is here
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
