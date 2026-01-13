import React from 'react';
import { ChatMessage, MessageRole } from '../types';

interface MessageBubbleProps {
  message: ChatMessage;
  onQuickReply?: (text: string) => void;
}

const formatContent = (content: string) => {
  const lines = content.split('\n');
  return lines.map((line, i) => {
    let formatted = line.trim();
    if (!formatted && line) return <div key={i} className="h-2" />;
    if (!formatted) return null;

    // Handle Headers
    if (formatted.startsWith('### ')) {
      return (
        <h4 key={i} className="text-[15px] font-extrabold text-slate-900 mb-2 mt-4 first:mt-0 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-indigo-500 rounded-full"></span>
          {formatted.replace('### ', '')}
        </h4>
      );
    }
    
    // Bold: **text**
    let inlineFormatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>');
    
    // Bullet: * or - at start
    if (formatted.startsWith('* ') || formatted.startsWith('- ')) {
      const bulletContent = inlineFormatted.replace(/^[*|-]\s/, '');
      return (
        <li key={i} className="ml-4 list-none mb-2 text-inherit font-medium flex items-start gap-2">
          <span className="mt-2 shrink-0"><i className="fas fa-circle text-[5px] opacity-60"></i></span>
          <span dangerouslySetInnerHTML={{ __html: bulletContent }} />
        </li>
      );
    }
    
    return (
      <p key={i} className="mb-2 last:mb-0 leading-relaxed text-inherit" dangerouslySetInnerHTML={{ __html: inlineFormatted }} />
    );
  });
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onQuickReply }) => {
  const isBot = message.role === MessageRole.BOT;

  return (
    <div className={`flex flex-col w-full mb-6 ${isBot ? 'items-start' : 'items-end'} animate-in slide-in-from-bottom-4 fade-in duration-500 fill-mode-both`}>
      <div className={`relative max-w-[85%] sm:max-w-[80%] px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl sm:rounded-[24px] shadow-md transition-all ${
        isBot 
          ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' 
          : 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-200/50'
      }`}>
        {isBot && (
          <div className="flex items-center mb-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-indigo-600">
            <i className="fas fa-stethoscope mr-1.5 text-[9px]"></i> Dr. Paws
          </div>
        )}
        <div className="text-[14px] sm:text-[15px] font-medium leading-relaxed">
          {formatContent(message.content)}
        </div>
        <div className={`text-[9px] mt-2 font-bold uppercase tracking-widest ${isBot ? 'text-slate-400' : 'text-indigo-100/70'} text-right`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      
      {isBot && message.quickReplies && message.quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 ml-1 max-w-[95%]">
          {message.quickReplies.map((reply, idx) => (
            <button
              key={idx}
              onClick={() => onQuickReply?.(reply)}
              className="text-[12px] bg-white text-indigo-600 border border-indigo-100 px-4 py-2.5 rounded-2xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm font-bold flex items-center gap-2 active:scale-95 group"
            >
              <span>{reply}</span>
              <i className="fas fa-chevron-right text-[8px] opacity-40 group-hover:opacity-100 transition-opacity"></i>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;