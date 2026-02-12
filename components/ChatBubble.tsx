
import React from 'react';

interface ChatBubbleProps {
  role: 'bot' | 'user';
  content: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ role, content }) => {
  const isBot = role === 'bot';
  
  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} items-end space-x-2 animate-bubble`}>
      {isBot && (
        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      )}
      <div
        className={`max-w-[85%] p-4 text-base md:text-lg leading-relaxed shadow-sm transition-all duration-300 ${
          isBot
            ? 'bg-white text-slate-700 rounded-2xl md:rounded-3xl rounded-bl-none border border-slate-100 font-medium'
            : 'bg-indigo-600 text-white rounded-2xl md:rounded-3xl rounded-br-none shadow-indigo-100 shadow-xl font-medium'
        }`}
      >
        {content}
      </div>
    </div>
  );
};

export default ChatBubble;
