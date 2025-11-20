import React from 'react';
import type { Hospital } from '../types';
import { useAppContext } from '../context/AppContext';

interface RateChartViewProps {
    hospital: Hospital | undefined;
}

const RateChartView: React.FC<RateChartViewProps> = ({ hospital }) => {
    const { t } = useAppContext();

    if (!hospital) {
        return (
            <div className="p-2">
                <h3 className="text-lg font-bold text-gray-800 mb-4">{t('rateChart')}</h3>
                <p>Hospital information not available.</p>
            </div>
        );
    }
    
    return (
        <div className="p-2">
            <h3 className="text-lg font-bold text-gray-800 mb-2">{t('rateChart')}</h3>
            <p className="text-sm text-gray-600 mb-4">for {hospital.name}</p>
            
            <div className="bg-white p-4 rounded-xl border shadow-sm">
                <div className="flow-root">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead>
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0">{t('serviceName')}</th>
                                        <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">{t('cost')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {hospital.services.map((service) => (
                                        <tr key={service.name}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0">{service.name}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 text-right font-mono">₹{service.cost.toLocaleString('en-IN')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RateChartView;
