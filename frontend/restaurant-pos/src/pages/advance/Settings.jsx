import React from "react";
import "./Settings.css";
import {
  FaCogs,
  FaEnvelopeOpenText,
  FaPalette,
  FaDollarSign,
  FaFingerprint,
  FaRobot,
  FaLanguage,
  FaFileInvoice,
  FaPercentage,
} from "react-icons/fa";

const Settings = () => {
  const settingsOptions = [
    {
      icon: <FaCogs />,
      title: "General",
      description: "Configure general site settings",
    },
    {
      icon: <FaEnvelopeOpenText />,
      title: "Outgoing Mail",
      description: "Configure outgoing email service preferences",
    },
    {
      icon: <FaPalette />,
      title: "Appearance",
      description: "Configure the site icon and background",
    },
    {
      icon: <FaDollarSign />,
      title: "Currency",
      description: "Configure site currency symbology",
    },
    {
      icon: <FaPercentage />,
      title: "Tax",
      description: "Configure tax rate, type, and implementation",
    },
    {
      icon: <FaFingerprint />,
      title: "Authentication",
      description: "Configure registration and related settings",
    },
    {
      icon: <FaRobot />,
      title: "Captcha",
      description: "Configure captcha settings and preferences",
    },
    {
      icon: <FaLanguage />,
      title: "Localization",
      description: "Configure localization settings for the site",
    },
    {
      icon: <FaFileInvoice />,
      title: "Invoice Printing",
      description: "Configure printing settings for sale invoices",
    },
  ];

  return (
    <div className="settings-container">
      <h2 className="settings-title">App Settings</h2>
      <div className="settings-grid">
        {settingsOptions.map((option, index) => (
          <div className="settings-card" key={index}>
            <div className="settings-icon">{option.icon}</div>
            <h3>{option.title}</h3>
            <p>{option.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;
