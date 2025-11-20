import React from 'react';

const DemoAmbulance: React.FC = () => {
  return (
    <div className="relative w-10 h-5">
      <svg
        viewBox="0 0 50 25"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute drop-shadow-md"
      >
        {/* Body */}
        <path d="M 2 8 L 2 20 L 38 20 L 38 12 L 45 8 L 2 8 Z" fill="white" stroke="#4A5568" strokeWidth="1.5" />
        {/* Cab */}
        <path d="M 38 12 L 48 12 L 50 20 L 38 20 Z" fill="white" stroke="#4A5568" strokeWidth="1.5" />
        {/* Wheels */}
        <circle cx="10" cy="20" r="4" fill="#2D3748" />
        <circle cx="35" cy="20" r="4" fill="#2D3748" />
        {/* Siren */}
        <rect x="20" y="4" width="8" height="4" rx="1" fill="#3B82F6" />
        {/* Red Cross */}
        <rect x="18" y="11" width="2" height="6" fill="#EF4444" />
        <rect x="16" y="13" width="6" height="2" fill="#EF4444" />
      </svg>
    </div>
  );
};

export default DemoAmbulance;
