import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

interface FeedbackViewProps {
  onBack: () => void;
}

const FeedbackView: React.FC<FeedbackViewProps> = ({ onBack }) => {
  const { t } = useAppContext();
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would send this feedback to a server.
    console.log('Feedback submitted:', feedback);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-center p-4">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800">{t('feedbackThanks')}</h2>
        <button
          onClick={onBack}
          className="mt-6 bg-blue-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-blue-700 transition-colors"
        >
          {t('goBack')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium self-start active:text-blue-800">&larr; {t('goBack')}</button>
      <div className="text-center mt-8 flex flex-col flex-grow">
        <div className="text-5xl mb-4">📝</div>
        <h2 className="text-2xl font-bold text-gray-800">{t('feedback')}</h2>
        <p className="text-gray-600 mt-2 mb-6 max-w-xs mx-auto">{t('feedbackPrompt')}</p>

        <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full flex-grow p-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Your suggestions here..."
            required
            minLength={10}
          />
          <button
            type="submit"
            className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-95 active:bg-blue-800"
          >
            {t('submitFeedback')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackView;