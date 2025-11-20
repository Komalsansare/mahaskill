import React, { useEffect, useState, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { UserRole } from '../types';
import { useAppContext } from '../context/AppContext';
import { INSPIRATIONAL_QUOTES, HEALTH_TIPS } from '../constants';

interface RoleSelectorProps {
  onSelectRole: (role: UserRole) => void;
  onManageSubscription: () => void;
  onFeedback: () => void;
  onDonate: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// Custom SVG Icons
const DoctorIcon = () => (
    <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m0 0v2m0 0v2m0-2h2m-2 0H8m4 6a2 2 0 100-4m0 4a2 2 0 110-4m0 0H8m4 0h4m-4-8a2 2 0 100-4m0 4a2 2 0 110-4m0 0V4m0 0h2m-2 0H8" transform="scale(0.8) translate(3, 3)"/>
        <path d="M15.3,18.3 C14.2,19.3 12.8,20 11.2,20 C8.8,20 7,18.2 7,15.8 C7,14.2 7.8,12.8 9,11.8 M12.5,12.5 L17,8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
const PatientIcon = () => (
    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75c-1.38 0-2.5-1.12-2.5-2.5S10.62 4.75 12 4.75s2.5 1.12 2.5 2.5S13.38 9.75 12 9.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.36 17.64c-.95-2.46-3.42-4.14-6.36-4.14s-5.41 1.68-6.36 4.14" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 10.5l-4.5 4.5m0-4.5l4.5 4.5" transform="scale(0.5) translate(22, -10)" stroke="currentColor" strokeWidth={2}/>
    </svg>
);
const RelativeIcon = () => (
    <svg className="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.122-1.28-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.122-1.28.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);
const AdminIcon = () => (
    <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h6M9 11.25h6M9 15.75h6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75v-1.5m0 1.5v-1.5m0 0h1.5m-1.5 0h-1.5" stroke="currentColor" strokeWidth={2}/>
    </svg>
);
const RoleButton: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
    <button
        onClick={onClick}
        className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm text-center flex flex-col items-center justify-start transition-all duration-200 hover:shadow-lg hover:border-blue-400 hover:scale-105 active:scale-95 group"
    >
        {icon}
        <h3 className="font-bold text-gray-800 mt-2 text-sm sm:text-base">{title}</h3>
        <p className="text-xs text-gray-500 mt-1 flex-grow">{description}</p>
    </button>
);


const HeartIcon = () => (
    <div className="relative w-24 h-24">
        <svg className="absolute w-full h-full text-blue-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
        <svg className="absolute w-full h-full text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path className="animate-ekg" d="M3 12h3l2-5 4 10 3-7h4"/>
        </svg>
    </div>
);


const Marquee: React.FC = () => {
    const [quotes] = useState<string[]>(() => {
        const marathiQuotes = [...INSPIRATIONAL_QUOTES.mr];
        return marathiQuotes.sort(() => 0.5 - Math.random());
    });
    
    const text = quotes.join(' ••• ');

    return (
        <div className="w-full overflow-hidden bg-white py-2.5 border-t border-gray-200">
            <style>{`
                @keyframes marquee {
                    0% { transform: translateX(0%); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 300s linear infinite;
                }
            `}</style>
            <div className="whitespace-nowrap">
                <span className="text-gray-500 font-medium text-sm inline-block animate-marquee">
                    {text}{text}
                </span>
            </div>
        </div>
    );
};

// Action buttons with new icons
const SubscriptionIconStyled = () => (
    <div className="bg-white rounded-full p-3 shadow-md mb-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
    </div>
);
const FeedbackIconStyled = () => (
    <div className="bg-white rounded-full p-3 shadow-md mb-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
    </div>
);
const DonateIconStyled = () => (
     <div className="bg-white rounded-full p-3 shadow-md mb-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
    </div>
);
const ChatbotIconStyled = () => (
    <div className="bg-white rounded-full p-3 shadow-md mb-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
    </div>
);


const BottomActionCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    onClick: () => void;
}> = ({ icon, title, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center justify-center text-center p-2 rounded-xl hover:bg-gray-100 transition-colors active:scale-95 group">
        {icon}
        <p className="text-xs font-semibold text-gray-700">{title}</p>
    </button>
);

const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelectRole, onManageSubscription, onFeedback, onDonate }) => {
    const { t, language } = useAppContext();
    const [tip, setTip] = useState('');

    // Chatbot state
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatHistory, setChatHistory] = useState<Message[]>([
        { role: 'model', text: 'नमस्कार! मी आज तुमची कशी मदत करू शकेन? लक्षात ठेवा, मी वैद्यकीय सल्ला देऊ शकत नाही.' }
    ]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const chatRef = useRef<Chat | null>(null);

    useEffect(() => {
        const tips = HEALTH_TIPS[language];
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        setTip(randomTip);
    }, [language]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', text: userInput };
        setChatHistory(prev => [...prev, userMessage]);
        const currentInput = userInput;
        setUserInput('');
        setIsLoading(true);

        try {
            if (!chatRef.current) {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const systemInstruction = `You are "महास्कील साथी", a friendly and helpful AI health assistant for the Mahaskill Seva-Sathi app. 
                You MUST respond only in the Marathi language.
                You can provide general health information, answer questions about the app's features (like referrals, tracking, bed management), and offer support. 
                You are NOT a medical professional and CANNOT give medical advice. 
                If a user asks for a diagnosis or medical advice, you MUST strongly advise them to consult a real doctor and state that you cannot provide medical help.
                Keep your answers concise and easy to understand. Your persona is helpful and empathetic.`;
                
                chatRef.current = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction,
                    }
                });
            }

            const response = await chatRef.current.sendMessage({ message: currentInput });
            const botMessage: Message = { role: 'model', text: response.text };
            setChatHistory(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Error calling Gemini API:", error);
            const errorMessage: Message = { role: 'model', text: 'क्षमस्व, मला एक त्रुटी आली आहे. कृपया पुन्हा प्रयत्न करा.' };
            setChatHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="relative flex flex-col h-full bg-gray-50">
             <style>{`
                @keyframes ekg-pulse {
                    0% { stroke-dashoffset: 100; }
                    50% { stroke-dashoffset: 0; }
                    100% { stroke-dashoffset: -100; }
                }
                .animate-ekg {
                    stroke-dasharray: 100;
                    animation: ekg-pulse 2.5s linear infinite;
                }
            `}</style>
            
            <div className="text-center pt-8 pb-4 px-4 flex-shrink-0">
                <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">{t('appTitle')}</h1>
                <p className="text-gray-500 mt-2 text-md">{t('selectRole')}</p>
            </div>

            <main className="flex-grow overflow-y-auto p-4 space-y-4">
                <div className="flex justify-center items-center py-4">
                    <HeartIcon />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <RoleButton icon={<DoctorIcon />} title={t('doctor')} description={t('doctorRoleDesc')} onClick={() => onSelectRole(UserRole.DOCTOR)} />
                    <RoleButton icon={<PatientIcon />} title={t('patient')} description={t('patientRoleDesc')} onClick={() => onSelectRole(UserRole.PATIENT)} />
                    <RoleButton icon={<AdminIcon />} title={t('admin')} description={t('adminRoleDesc')} onClick={() => onSelectRole(UserRole.ADMIN)} />
                    <RoleButton icon={<RelativeIcon />} title={t('relative')} description={t('relativeRoleDesc')} onClick={() => onSelectRole(UserRole.RELATIVE)} />
                </div>
                
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg">
                    <h3 className="font-bold text-teal-800 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" /></svg>
                        {t('dailyHealthTip')}
                    </h3>
                    <p className="text-sm text-teal-700 mt-1">{tip}</p>
                </div>
            </main>
            
            <footer className="w-full bg-gray-50/80 backdrop-blur-sm border-t border-gray-200">
                 <div className="grid grid-cols-4 gap-2 px-4 py-2">
                    <BottomActionCard icon={<SubscriptionIconStyled />} title={t('manageSubscription')} onClick={onManageSubscription} />
                    <BottomActionCard icon={<FeedbackIconStyled />} title={t('feedback')} onClick={onFeedback} />
                    <BottomActionCard icon={<DonateIconStyled />} title={t('donate')} onClick={onDonate} />
                    <BottomActionCard icon={<ChatbotIconStyled />} title={t('aiAssistant')} onClick={() => setIsChatOpen(true)} />
                </div>
                <Marquee />
            </footer>

            {isChatOpen && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setIsChatOpen(false)}>
                    <div className="bg-white w-full max-w-md h-[85%] rounded-t-2xl shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <header className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl flex-shrink-0">
                            <h3 className="font-bold text-lg text-gray-800">{t('aiAssistant')}</h3>
                            <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
                        </header>
                        
                        <div ref={chatContainerRef} className="flex-grow p-4 overflow-y-auto space-y-4">
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] px-4 py-2 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                                        <p className="text-sm break-words">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                                        <span className="w-2 h-2 bg-gray-500 rounded-full inline-block animate-pulse"></span>
                                        <span className="w-2 h-2 ml-1 bg-gray-500 rounded-full inline-block animate-pulse delay-75"></span>
                                        <span className="w-2 h-2 ml-1 bg-gray-500 rounded-full inline-block animate-pulse delay-150"></span>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <footer className="p-2 border-t bg-white flex-shrink-0">
                            <form onSubmit={handleSendMessage} className="flex gap-2">
                                <input
                                    type="text"
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    placeholder="Ask something..."
                                    disabled={isLoading}
                                    className="flex-grow rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100"
                                />
                                <button type="submit" disabled={isLoading || !userInput.trim()} className="bg-blue-600 text-white px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors flex items-center justify-center">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                                </button>
                            </form>
                        </footer>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoleSelector;
