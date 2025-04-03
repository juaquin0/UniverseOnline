import React from "react";

const ChemLogo: React.FC = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="w-6 h-6"
    >
      <path
        d="M10 2v6m4-6v6m-7 6a7 7 0 1 0 14 0 7 7 0 0 0-14 0z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12a3 3 0 0 0-3 3v5m6-5a3 3 0 0 0-3-3 3 3 0 0 0-3 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ChemLogo;
