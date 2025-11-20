import React from 'react';
import { useAppContext } from '../context/AppContext';

const SchemesView = () => {
    const { t } = useAppContext();

    return (
        <div className="p-2">
            <h3 className="text-lg font-bold text-gray-800 mb-2">{t('govSchemes')}</h3>
            <p className="text-sm text-gray-600 mb-4">{t('schemeInfo')}</p>

            <div className="space-y-4">
                <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <h4 className="font-bold text-blue-700">{t('scheme1Title')}</h4>
                    <p className="text-sm text-gray-600 mt-2">{t('scheme1Desc')}</p>
                    <a href="https://www.jeevandayee.gov.in/" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline mt-2 inline-block">Learn More →</a>
                </div>

                <div className="bg-white p-4 rounded-xl border shadow-sm">
                    <h4 className="font-bold text-gray-800 mb-2">{t('importantDocumentsTitle')}</h4>
                    <p className="text-sm text-gray-600 mb-3">{t('importantDocumentsDesc')}</p>
                    <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                        <li>{t('docAadhaar')}</li>
                        <li>{t('docRation')}</li>
                        <li>{t('docIncome')}</li>
                        <li>{t('docDomicile')}</li>
                        <li>{t('docPhoto')}</li>
                        <li>{t('docMedical')}</li>
                    </ul>
                    <p className="text-xs text-gray-500 mt-4 italic">{t('docNote')}</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-dashed">
                     <h4 className="font-bold text-gray-500">More Schemes Coming Soon</h4>
                    <p className="text-sm text-gray-500 mt-2">We are working on adding more information about other national and state health schemes.</p>
                </div>
            </div>
        </div>
    );
};

export default SchemesView;