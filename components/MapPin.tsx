import React from 'react';

interface MapPinProps {
    isSos: boolean;
    patientId: string;
}

const MapPin: React.FC<MapPinProps> = ({ isSos, patientId }) => {
    const pinColor = isSos ? 'fill-red-500' : 'fill-blue-500';
    const ringColor = isSos ? 'bg-red-500' : 'bg-blue-500';

    return (
        <div className="relative flex flex-col items-center group">
            <style>
                {`
                @keyframes pulse-sos-pin {
                    0%, 100% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(3); opacity: 0; }
                }
                .animate-pulse-sos-pin {
                    animation: pulse-sos-pin 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
                }
                `}
            </style>
            <div className="relative w-6 h-6">
                {isSos && <div className={`absolute -top-1 -left-1 w-8 h-8 rounded-full ${ringColor} animate-pulse-sos-pin`}></div>}
                <svg viewBox="0 0 24 24" className={`w-full h-full relative drop-shadow-lg ${pinColor}`} style={{transform: 'rotate(45deg)'}}>
                    <path d="M12 0C7.58 0 4 3.58 4 8c0 5.25 8 16 8 16s8-10.75 8-16c0-4.42-3.58-8-8-8z"/>
                    <circle cx="12" cy="8" r="2.5" fill="white"/>
                </svg>
            </div>
            <div className="absolute -bottom-5 bg-white/80 backdrop-blur-sm px-1.5 py-0.5 rounded-md shadow text-xs font-mono border border-gray-200/50 opacity-0 group-hover:opacity-100 transition-opacity">
                {patientId}
            </div>
        </div>
    );
};

export default MapPin;