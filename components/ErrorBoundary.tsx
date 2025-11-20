import React, { Component, ReactNode, useState } from 'react';
import { GoogleGenAI } from '@google/genai';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

// A functional component is needed to use the context hook.
const ErrorBoundaryContent: React.FC<{ error: Error | null, onReset: () => void }> = ({ error, onReset }) => {
    // This component cannot use hooks that depend on context, as the context provider may be part of the error.
    // We will use hardcoded strings instead of the `t` function.
    const [aiExplanation, setAiExplanation] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);

    const getAiHelp = async () => {
        if (!error) return;
        setIsAiLoading(true);
        setAiExplanation('');
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `Explain this technical JavaScript error to a non-technical user in simple Marathi, and suggest a simple action like reloading the page. Keep it short and friendly. Error: "${error.toString()}"`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setAiExplanation(response.text);

        } catch (e) {
            console.error("AI help failed:", e);
            setAiExplanation("Sorry, I couldn't analyze the error right now. Please try reloading the page.");
        } finally {
            setIsAiLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4 bg-gray-50">
            <h2 className="text-xl font-bold text-red-600 mb-2">Something went wrong.</h2>
            <p className="text-gray-600 mb-6">An unexpected error occurred. Please try reloading the page.</p>
            
            <button
                onClick={onReset}
                className="bg-blue-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-blue-700 transition-colors mb-4"
            >
                Reload Page
            </button>

            <button
                onClick={getAiHelp}
                disabled={isAiLoading}
                className="bg-teal-500 text-white font-bold py-2 px-6 rounded-xl hover:bg-teal-600 transition-colors disabled:bg-gray-400"
            >
                {isAiLoading ? 'Analyzing...' : 'Ask AI for Help'}
            </button>

            {aiExplanation && (
                <div className="mt-4 p-3 bg-teal-50 border border-teal-200 rounded-lg text-left">
                    <h4 className="font-bold text-teal-800">AI Assistant Says:</h4>
                    <p className="text-sm text-teal-700">{aiExplanation}</p>
                </div>
            )}
        </div>
    );
};


class ErrorBoundary extends Component<Props, State> {
  // FIX: Using a constructor with super(props) to correctly initialize the component.
  // This ensures `this.props` and `this.setState` are available on the instance, resolving the errors.
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
    console.error("Uncaught error:", error, errorInfo);
  }
  
  handleReset = () => {
    window.location.reload();
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent error={this.state.error} onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;