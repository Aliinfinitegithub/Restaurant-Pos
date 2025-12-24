import React, { useState, useMemo } from "react";
import Flag from "react-world-flags";
import "./Languages.css";

// List of languages with country codes
const languages = [
  { code: "en", name: "English", countryCode: "GB" },
  { code: "ar", name: "Arabic", countryCode: "SA" },
  { code: "ja", name: "Japanese", countryCode: "JP" },
  { code: "ru", name: "Russian", countryCode: "RU" },
  { code: "it", name: "Italian", countryCode: "IT" },
  { code: "id", name: "Indonesian", countryCode: "ID" },
  { code: "es", name: "Spanish", countryCode: "ES" },
  { code: "de", name: "German", countryCode: "DE" },
  { code: "pt", name: "Portuguese", countryCode: "PT" },
  { code: "zh", name: "Chinese", countryCode: "CN" },
  { code: "tr", name: "Turkish", countryCode: "TR" },
  { code: "bn", name: "Bangali", countryCode: "BD" },
  { code: "hi", name: "Hindi", countryCode: "IN" },
  { code: "ur", name: "Urdu", countryCode: "PK" },
  { code: "fr", name: "French", countryCode: "FR" },
  { code: "ko", name: "Korean", countryCode: "KR" },
  { code: "nl", name: "Dutch", countryCode: "NL" },
  { code: "sv", name: "Swedish", countryCode: "SE" },
  { code: "no", name: "Norwegian", countryCode: "NO" },
  { code: "da", name: "Danish", countryCode: "DK" },
  { code: "fi", name: "Finnish", countryCode: "FI" },
  { code: "pl", name: "Polish", countryCode: "PL" },
  { code: "cz", name: "Czech", countryCode: "CZ" },
  { code: "gr", name: "Greek", countryCode: "GR" },
  { code: "hu", name: "Hungarian", countryCode: "HU" },
  { code: "ro", name: "Romanian", countryCode: "RO" },
  { code: "sk", name: "Slovak", countryCode: "SK" },
  { code: "si", name: "Slovenian", countryCode: "SI" },
  { code: "hr", name: "Croatian", countryCode: "HR" },
  { code: "bg", name: "Bulgarian", countryCode: "BG" },
  { code: "ua", name: "Ukrainian", countryCode: "UA" },
  { code: "th", name: "Thai", countryCode: "TH" },
  { code: "vi", name: "Vietnamese", countryCode: "VN" },
  { code: "my", name: "Malay", countryCode: "MY" },
  { code: "ph", name: "Filipino", countryCode: "PH" },
  { code: "pk", name: "Punjabi", countryCode: "PK" },
  { code: "ar-eg", name: "Egyptian Arabic", countryCode: "EG" },
  { code: "he", name: "Hebrew", countryCode: "IL" },
  { code: "fa", name: "Persian", countryCode: "IR" },
  { code: "pa", name: "Punjabi", countryCode: "IN" },
  { code: "ta", name: "Tamil", countryCode: "IN" },
  { code: "te", name: "Telugu", countryCode: "IN" },
  { code: "ml", name: "Malayalam", countryCode: "IN" },
  { code: "kn", name: "Kannada", countryCode: "IN" },
  { code: "mr", name: "Marathi", countryCode: "IN" },
  { code: "gu", name: "Gujarati", countryCode: "IN" },
  { code: "si", name: "Sinhala", countryCode: "LK" },
  { code: "am", name: "Amharic", countryCode: "ET" },
];

const Languages = () => {
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleSelect = (lang) => {
    setSelectedLanguage(lang);
  };

  // Filtered and Sorted Languages
  const filteredLanguages = useMemo(() => {
    const filtered = languages.filter((lang) =>
      lang.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return filtered.sort((a, b) => {
      if (sortOrder === "asc") return a.name.localeCompare(b.name);
      return b.name.localeCompare(a.name);
    });
  }, [searchTerm, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredLanguages.length / itemsPerPage);
  const paginatedLanguages = filteredLanguages.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="languages-container">
      <h2>Select Language</h2>

      {/* Search & Sort */}
      <div className="controls">
        <input
          type="text"
          placeholder="Search language..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1); // reset to first page on search
          }}
        />
        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="asc">Sort A-Z</option>
          <option value="desc">Sort Z-A</option>
        </select>
      </div>

      {/* Language Table */}
      <table className="languages-table">
        <thead>
          <tr>
            <th>Flag</th>
            <th>Language</th>
          </tr>
        </thead>
        <tbody>
          {paginatedLanguages.map((lang) => (
            <tr
              key={lang.code}
              className={selectedLanguage.code === lang.code ? "selected" : ""}
              onClick={() => handleSelect(lang)}
            >
              <td>
                <Flag code={lang.countryCode} height="30" />
              </td>
              <td>{lang.name}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>

      <p className="selected-language">
        Selected Language: <strong>{selectedLanguage.name}</strong>
      </p>
    </div>
  );
};

export default Languages;
