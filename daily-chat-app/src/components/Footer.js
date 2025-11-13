// src/components/Footer.js
import React from "react";
import bcLogo from "../assets/bc-logo.png"; // Make sure logo exists

function Footer() {
  return (
    <div className="footer">
      <img src={bcLogo} alt="Boston College Logo" className="h-8 w-auto" />
      <span>Boston College | Eagle Chat</span>
    </div>
  );
}

export default Footer;
