import React, { useState, useEffect } from 'react';
import DemoAmbulance from './DemoAmbulance';
import { useAppContext } from '../../context/AppContext';

const SatelliteViewMapBackgroundDemo = () => (
    <>
        <style>{`
            .map-ground-demo {
                background: #567d46;
                position: absolute;
                inset: 0;
            }
            .map-features-demo {
                position: absolute;
                inset: 0;
                overflow: hidden;
            }
            .road-demo {
                position: absolute;
                background-color: #4B5563;
                z-index: 2;
            }
            .road-main-demo {
                left: 50%;
                width: 8px;
                height: 100%;
                transform: translateX(-50%);
            }
            .road-secondary-demo {
                top: 60%;
                height: 7px;
                width: 100%;
                transform: translateY(-50%);
            }
            .building-demo {
                position: absolute;
                background-color: #A1A1AA;
                border: 1px solid #71717A;
                z-index: 3;
            }
            .b1-demo { top: 10%; left: 15%; width: 25%; height: 30%; }
            .b2-demo { bottom: 10%; right: 5%; width: 40%; height: 20%; }
            @keyframes pulse-hospital-demo {
                0%, 100% { transform: scale(1); opacity: 0.7; }
                50% { transform: scale(1.3); opacity: 1; }
            }
            .animate-pulse-hospital-demo {
                animation: pulse-hospital-demo 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
        `}</style>
        <div className="map-ground-demo"></div>
        <div className="map-features-demo">
            <div className="road-demo road-main-demo"></div>
            <div className="road-demo road-secondary-demo"></div>
            <div className="building-demo b1-demo"></div>
            <div className="building-demo b2-demo"></div>
        </div>
    </>
);


const TrackingDemo = () => {
    const { t } = useAppContext();
    const [eta, setEta] = useState(12);

    useEffect(() => {
        const interval = setInterval(() => {
            setEta(prev => (prev > 2 ? prev - 1 : 12));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-full h-56 bg-gray-800 rounded-xl overflow-hidden border border-gray-500 shadow-lg">
                <SatelliteViewMapBackgroundDemo />
                {/* Hospital Marker */}
                <div className="absolute z-20" style={{top: '60%', left: '50%', transform: 'translate(-50%, -50%)'}}>
                    <div className="relative flex items-center justify-center">
                        <div className="absolute w-8 h-8 bg-blue-500 rounded-full animate-pulse-hospital-demo"></div>
                        <div className="relative w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg border-2 border-white">
                            H
                        </div>
                    </div>
                </div>
                {/* Ambulance */}
                <div className="absolute w-full h-full animate-drive z-20">
                     <style>{`
                        @keyframes drive {
                            0% { transform: translate(10px, 120px) rotate(20deg); }
                            100% { transform: translate(120px, 55px) rotate(0deg); }
                        }
                        .animate-drive {
                           animation: drive 12s linear infinite;
                        }
                    `}</style>
                    <DemoAmbulance />
                </div>
            </div>
            <div className="mt-4 bg-white p-3 rounded-lg border text-center">
                <p className="text-xs text-gray-500 uppercase">{t('etaLabel')}</p>
                <p className="text-2xl font-bold text-blue-600">~ {eta} {t('minutes')}</p>
            </div>
        </div>
    );
};

export default TrackingDemo;
