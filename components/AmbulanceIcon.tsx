
import React from 'react';

const AmbulanceIcon: React.FC<{ isSos: boolean }> = ({ isSos }) => {
  return (
    <div className="relative w-12 h-6" style={{ animation: isSos ? 'none' : 'bob 1.5s ease-in-out infinite' }}>
        <style>
            {`
                @keyframes bob {
                    0% { transform: translateY(0); }
                    50% { transform: translateY(-2px); }
                    100% { transform: translateY(0); }
                }
            `}
        </style>
      <svg
        viewBox="0 0 50 25"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute drop-shadow-lg"
      >
        {/* Body */}
        <path d="M 2 8 L 2 20 L 38 20 L 38 12 L 45 8 L 2 8 Z" fill="white" stroke="#4A5568" strokeWidth="1" />
        {/* Cab */}
        <path d="M 38 12 L 48 12 L 50 20 L 38 20 Z" fill="white" stroke="#4A5568" strokeWidth="1" />
        {/* Wheels */}
        <circle cx="10" cy="20" r="4" fill="#2D3748" />
        <circle cx="35" cy="20" r="4" fill="#2D3748" />
        <circle cx="10" cy="20" r="1.5" fill="white" />
        <circle cx="35" cy="20" r="1.5" fill="white" />
        {/* Siren */}
        <rect x="20" y="4" width="8" height="4" rx="1" fill={isSos ? "#EF4444" : "#3B82F6"}>
          {isSos && (
            <animate
              attributeName="fill"
              values="#EF4444;#F87171;#EF4444"
              dur="0.5s"
              repeatCount="indefinite"
            />
          )}
        </rect>
        {/* Red Cross */}
        <rect x="18" y="11" width="2" height="6" fill="#EF4444" />
        <rect x="16" y="13" width="6" height="2" fill="#EF4444" />
         {/* Window */}
        <path d="M 40 12 L 40 18 L 48 18 L 48 12 Z" fill="#A0AEC0" />
      </svg>
    </div>
  );
};

export default AmbulanceIcon;
