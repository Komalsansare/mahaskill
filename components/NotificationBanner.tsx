
import React, { useEffect, useState } from 'react';

interface NotificationBannerProps {
  message: string;
  type: 'SOS' | 'InTransit' | 'Info';
  onClose: () => void;
}

const NotificationIcon: React.FC<{ type: NotificationBannerProps['type'] }> = ({ type }) => {
    if (type === 'SOS') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
        );
    }
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
};

const NotificationBanner: React.FC<NotificationBannerProps> = ({ message, type, onClose }) => {
    const [isExiting, setIsExiting] = useState(false);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            onClose();
        }, 300); // Match animation duration
    };

    useEffect(() => {
        const timer = setTimeout(handleClose, 7000); // Auto-dismiss after 7 seconds
        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const typeStyles = {
        SOS: 'bg-red-500 text-white',
        InTransit: 'bg-blue-500 text-white',
        Info: 'bg-teal-500 text-white',
    };
    
    const animationClass = isExiting ? 'animate-slide-out' : 'animate-slide-in';
    const baseStyles = `w-full rounded-lg p-3 flex items-center justify-between shadow-xl text-sm font-medium ${animationClass}`;

    return (
        <div className={`${baseStyles} ${typeStyles[type]}`}>
            <style>{`
                @keyframes slide-in-from-right {
                    0% { transform: translateX(100%); opacity: 0; }
                    100% { transform: translateX(0); opacity: 1; }
                }
                @keyframes slide-out-to-right {
                    0% { transform: translateX(0); opacity: 1; }
                    100% { transform: translateX(100%); opacity: 0; }
                }
                .animate-slide-in { animation: slide-in-from-right 0.3s ease-out forwards; }
                .animate-slide-out { animation: slide-out-to-right 0.3s ease-out forwards; }
            `}</style>
            <div className="flex items-center">
                <div className="mr-3 flex-shrink-0">
                    <NotificationIcon type={type} />
                </div>
                <span className="flex-grow">{message}</span>
            </div>
            <button onClick={handleClose} className="ml-4 p-1 rounded-full hover:bg-white/20 transition-colors flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};

export default NotificationBanner;
