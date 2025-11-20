import React from 'react';
import type { Referral } from '../types';
import { ReferralStatus } from '../types';
import { HOSPITAL_LOCATION } from '../constants';
import MapPin from './MapPin';


// Define map boundaries based on hospital location
const MAP_BOUNDS = {
  minLat: HOSPITAL_LOCATION.lat - 0.15,
  maxLat: HOSPITAL_LOCATION.lat + 0.15,
  minLng: HOSPITAL_LOCATION.lng - 0.15,
  maxLng: HOSPITAL_LOCATION.lng + 0.15,
};

const SatelliteViewMapBackground = () => (
    <>
        <style>{`
            .map-ground {
                background: #567d46; /* A dark, earthy green */
                background-image: radial-gradient(circle, #6a9955 1px, transparent 1px);
                background-size: 5px 5px;
                position: absolute;
                inset: 0;
            }
            .map-features {
                position: absolute;
                inset: 0;
                overflow: hidden;
            }
            .road {
                position: absolute;
                background-color: #4B5563; /* A dark asphalt grey */
                z-index: 2;
                box-shadow: 0 0 3px 1px rgba(0,0,0,0.2);
            }
            .road-main {
                left: 50%;
                width: 10px;
                height: 100%;
                transform: translateX(-50%);
            }
            .road-secondary {
                top: 35%;
                height: 8px;
                width: 100%;
                transform: translateY(-50%);
            }
            .road-tertiary {
                top: 75%;
                left: -10%;
                height: 7px;
                width: 80%;
                transform: translateY(-50%) rotate(-10deg);
            }
            .building {
                position: absolute;
                background-color: #A1A1AA; /* Muted grey for buildings */
                border: 1px solid #71717A;
                z-index: 3;
            }
            .b1 { top: 20%; left: 30%; width: 10%; height: 8%; }
            .b2 { top: 40%; left: 65%; width: 15%; height: 12%; transform: rotate(15deg); }
            .b3 { top: 70%; left: 25%; width: 12%; height: 10%; }
            .b4 { top: 15%; left: 70%; width: 8%; height: 15%; }

            .water {
                position: absolute;
                background-color: #3B82F6; /* Deeper blue for water */
                border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
                z-index: 1;
                width: 45%;
                height: 30%;
                top: 45%;
                left: 10%;
                opacity: 0.8;
            }
            @keyframes pulse-hospital {
                0%, 100% { transform: scale(1); opacity: 0.7; }
                50% { transform: scale(1.3); opacity: 1; }
            }
            .animate-pulse-hospital {
                animation: pulse-hospital 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
        `}</style>
        <div className="map-ground"></div>
        <div className="map-features">
            <div className="water"></div>
            <div className="road road-main"></div>
            <div className="road road-secondary"></div>
            <div className="road road-tertiary"></div>
            <div className="building b1"></div>
            <div className="building b2"></div>
            <div className="building b3"></div>
            <div className="building b4"></div>
        </div>
    </>
);


const MapView: React.FC<{patients: Referral[]}> = ({patients}) => {
    
    const getPosition = (location: {lat: number, lng: number}) => {
        const top = 100 - ((location.lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat) * 100);
        const left = ((location.lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng) * 100);
        return {top: `${top}%`, left: `${left}%`};
    };

    const hospitalPosition = getPosition(HOSPITAL_LOCATION);

    return (
        <div className="relative w-full h-64 bg-gray-800 rounded-xl overflow-hidden border border-gray-500 my-4 shadow-lg">
            <SatelliteViewMapBackground />
            {/* Hospital Marker */}
            <div className="absolute z-20" style={{top: hospitalPosition.top, left: hospitalPosition.left, transform: 'translate(-50%, -50%)'}}>
                 <div className="relative flex items-center justify-center">
                    <div className="absolute w-8 h-8 bg-blue-500 rounded-full animate-pulse-hospital"></div>
                    <div className="relative w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg border-2 border-white">
                        H
                    </div>
                </div>
            </div>
            
            {/* Patient Markers */}
            {patients.map(p => {
                if(!p.location) return null;
                const pos = getPosition(p.location);

                return (
                    <div 
                        key={p.id} 
                        className="absolute transition-all duration-1000 ease-linear z-20" 
                        style={{
                            top: pos.top, 
                            left: pos.left, 
                            transform: `translate(-50%, -50%)`
                        }}
                    >
                       <MapPin isSos={p.status === ReferralStatus.SOS} patientId={p.id} />
                    </div>
                );
            })}
        </div>
    );
};

export default MapView;
