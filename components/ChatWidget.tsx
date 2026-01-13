import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { dbService } from '../services/dbService';
import { ChatMessage, MessageRole, ChatbotConfig, Appointment } from '../types';
import MessageBubble from './MessageBubble';
import { SUMMARY_PROMPT } from '../constants';

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [pendingAppointment, setPendingAppointment] = useState<Appointment | null>(null);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));
  
  const geminiRef = useRef<GeminiService | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const getContextReplies = () => {
    if (pendingAppointment) return ["Yes, Confirm", "No, Edit Details"];
    if (isBooking) return ["Cancel booking", "What are your hours?", "Emergency contacts"];
    return ["Pet Health Tips", "Vaccination guide", "Book a visit", "Summarize chat"];
  };

  useEffect(() => {
    const config: ChatbotConfig = window.VetChatbotConfig || {};
    const contextString = JSON.stringify(config);
    geminiRef.current = new GeminiService(contextString);

    const saved = dbService.getChatHistory(sessionId);
    if (saved.length > 0) {
      setMessages(saved);
    } else {
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        role: MessageRole.BOT,
        content: `Hi ${config.userName || 'there'}! Dr. Paws here from Happy Tails Wellness. 🐾 How is ${config.petName || 'your pet'} doing today? I'm here to help with any health questions or to get you scheduled for a wellness visit!`,
        timestamp: new Date(),
        quickReplies: getContextReplies()
      };
      setMessages([welcomeMsg]);
      dbService.saveMessage(sessionId, welcomeMsg);
    }

    const handleTriggerBooking = () => {
      setIsOpen(true);
      setShowAppointments(false);
      setTimeout(() => {
        handleSend("I'd like to book an appointment.");
      }, 300);
    };
    window.addEventListener('trigger-vet-booking', handleTriggerBooking);
    return () => window.removeEventListener('trigger-vet-booking', handleTriggerBooking);
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading, isOpen, showAppointments]);

  const validatePhone = (phone: string): boolean => {
    // Check for at least 10 digits, allowing common separators
    const phoneRegex = /^(\+?\d{1,3}[- ]?)?\d{10}$/;
    return phoneRegex.test(phone.trim().replace(/[\s-()]/g, ''));
  };

  const validateDateTime = (dateTime: string): boolean => {
    // Basic check for a date-like string or reasonable length
    return dateTime.trim().length >= 8;
  };

  const handleSend = async (overrideText?: string) => {
    const textToSend = overrideText || inputValue;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    dbService.saveMessage(sessionId, userMsg);
    setInputValue('');
    setIsLoading(true);

    // Handle manual confirmation flow
    if (pendingAppointment) {
      setIsLoading(false);
      if (textToSend.toLowerCase().includes('yes') || textToSend.toLowerCase().includes('confirm')) {
        dbService.saveAppointment(pendingAppointment);
        const successMsg: ChatMessage = {
          id: Date.now().toString() + '-success',
          role: MessageRole.BOT,
          content: `Purr-fect! 🐾 Your visit is confirmed for **${pendingAppointment.dateTime}**. We can't wait to see you and **${pendingAppointment.petName}**! Is there anything else I can help with?`,
          timestamp: new Date(),
          quickReplies: getContextReplies()
        };
        setPendingAppointment(null);
        setIsBooking(false);
        setMessages(prev => [...prev, successMsg]);
        dbService.saveMessage(sessionId, successMsg);
      } else {
        const resetMsg: ChatMessage = {
          id: Date.now().toString() + '-reset',
          role: MessageRole.BOT,
          content: "No worries! 🐾 What details would you like to change? Just let me know and we'll fix it up.",
          timestamp: new Date(),
          quickReplies: ["Cancel booking"]
        };
        setPendingAppointment(null);
        setMessages(prev => [...prev, resetMsg]);
        dbService.saveMessage(sessionId, resetMsg);
      }
      return;
    }

    try {
      const response = await geminiRef.current?.sendMessage(userMsg.content);

      if (response?.type === 'function_call') {
        for (const call of response.calls) {
          if (call.name === 'request_appointment') {
            setIsBooking(true);
            const botMsg: ChatMessage = {
              id: Date.now().toString() + '-bot',
              role: MessageRole.BOT,
              content: "I'd love to help with that! 🗓️ To get your visit on the calendar, I just need a few details: \n\n1. **Owner's Name**\n2. **Pet's Name**\n3. **Phone Number**\n4. **Preferred Date & Time**\n\nPlease let me know those! 🐾",
              timestamp: new Date(),
              quickReplies: ["Cancel booking"]
            };
            setMessages(prev => [...prev, botMsg]);
            dbService.saveMessage(sessionId, botMsg);
          } else if (call.name === 'confirm_booking') {
            const args = call.args as any;
            
            const isPhoneValid = validatePhone(args.phoneNumber);
            const isDateValid = validateDateTime(args.dateTime);

            if (!isPhoneValid || !isDateValid) {
              let errorMsg = "Oops! I hit a small snag with those details. 🐾\n\n";
              if (!isPhoneValid) errorMsg += "- That **phone number** seems invalid. Please provide a standard 10-digit number. 📞\n";
              if (!isDateValid) errorMsg += "- The **date and time** was a bit unclear. Could you specify when you'd like to come in? (e.g., 'Next Tuesday at 2pm') 🗓️\n";
              errorMsg += "\nPlease provide the corrected info!";

              const botMsg: ChatMessage = {
                id: Date.now().toString() + '-error',
                role: MessageRole.BOT,
                content: errorMsg,
                timestamp: new Date(),
                quickReplies: ["Cancel booking"]
              };
              setMessages(prev => [...prev, botMsg]);
              dbService.saveMessage(sessionId, botMsg);
            } else {
              const newApp: Appointment = {
                ownerName: args.ownerName,
                petName: args.petName,
                phoneNumber: args.phoneNumber,
                dateTime: args.dateTime,
                sessionId,
                createdAt: new Date()
              };
              setPendingAppointment(newApp);
              const botMsg: ChatMessage = {
                id: Date.now().toString() + '-review',
                role: MessageRole.BOT,
                content: `### Review Your Details 🩺\n\n- **Pet:** ${newApp.petName}\n- **Owner:** ${newApp.ownerName}\n- **Time:** ${newApp.dateTime}\n- **Contact:** ${newApp.phoneNumber}\n\n**Does everything look correct?**`,
                timestamp: new Date(),
                quickReplies: ["Yes, Confirm", "No, Edit Details"]
              };
              setMessages(prev => [...prev, botMsg]);
              dbService.saveMessage(sessionId, botMsg);
            }
          } else if (call.name === 'summarize_conversation') {
             const summaryResponse = await geminiRef.current?.sendMessage(SUMMARY_PROMPT);
             const botMsg: ChatMessage = {
                id: Date.now().toString() + '-summary',
                role: MessageRole.BOT,
                content: summaryResponse?.content || "We've had a great talk about your pet's wellness! 🐾",
                timestamp: new Date(),
                quickReplies: getContextReplies()
              };
              setMessages(prev => [...prev, botMsg]);
              dbService.saveMessage(sessionId, botMsg);
          }
        }
      } else {
        const botMsg: ChatMessage = {
          id: Date.now().toString() + '-bot',
          role: MessageRole.BOT,
          content: response?.content || "I'm here to help! Could you tell me a bit more? 🐾",
          timestamp: new Date(),
          quickReplies: getContextReplies()
        };
        setMessages(prev => [...prev, botMsg]);
        dbService.saveMessage(sessionId, botMsg);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.BOT,
        content: "Oops! I seems to have tripped over my own paws. 🐾 Let's try that again!",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickReply = (text: string) => {
    if (text === "Cancel booking") {
      setIsBooking(false);
      setPendingAppointment(null);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.BOT,
        content: "No problem! How else can I help today? 🐾",
        timestamp: new Date(),
        quickReplies: getContextReplies()
      }]);
      return;
    }
    if (text === "Summarize chat") {
      handleSend("Could you give me a summary of our conversation?");
      return;
    }
    if (text === "Pet Health Tips") {
      handleSend("Give me some general health tips for my pet.");
      return;
    }
    handleSend(text);
  };

  const appointments = dbService.getAppointments();

  return (
    <div className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-[100] flex flex-col items-end pointer-events-none w-full sm:w-auto p-4 sm:p-0">
      {isOpen && (
        <div className="pointer-events-auto w-full sm:w-[380px] md:w-[420px] h-[80vh] sm:h-[600px] max-h-[85vh] bg-white rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] flex flex-col mb-4 overflow-hidden border border-slate-200/50 animate-in slide-in-from-bottom-12 fade-in duration-500 ease-out origin-bottom-right">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 px-5 py-4 flex justify-between items-center text-white shrink-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16 pointer-events-none"></div>
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-lg border border-white/20">
                <i className="fas fa-stethoscope text-base"></i>
              </div>
              <div>
                <h3 className="font-extrabold text-[15px] tracking-tight leading-none mb-1">Happy Tails Wellness</h3>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-100/90">Dr. Paws AI</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 relative z-10">
               <button 
                onClick={() => setShowAppointments(!showAppointments)} 
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all active:scale-90 ${showAppointments ? 'bg-white text-indigo-600' : 'hover:bg-white/10 text-white'}`}
                title="My Bookings"
              >
                <i className="fas fa-calendar-alt text-sm"></i>
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-white/10 w-9 h-9 flex items-center justify-center rounded-xl transition-all active:scale-90 text-white"
                aria-label="Close Chat"
              >
                <i className="fas fa-times text-sm"></i>
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div ref={scrollRef} className="flex-1 px-5 py-6 overflow-y-auto bg-slate-50/30 custom-scrollbar flex flex-col gap-1 relative">
            {showAppointments ? (
              <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="font-black text-slate-800 text-sm uppercase tracking-widest">Upcoming Visits</h4>
                  <button onClick={() => setShowAppointments(false)} className="text-[10px] font-bold text-indigo-600 uppercase">Back to Chat</button>
                </div>
                {appointments.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {appointments.map((app, i) => (
                      <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <p className="text-xs font-black text-indigo-600 uppercase">{app.petName}</p>
                          <span className="text-[9px] text-slate-400 font-bold uppercase">{new Date(app.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-800">{app.dateTime}</p>
                        <p className="text-[10px] text-slate-400 font-medium italic">Confirmed for {app.ownerName}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 opacity-40">
                    <i className="fas fa-calendar-times text-3xl mb-3"></i>
                    <p className="text-xs font-bold uppercase tracking-widest">No visits booked</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {messages.map(msg => (
                  <MessageBubble key={msg.id} message={msg} onQuickReply={handleQuickReply} />
                ))}
                {isLoading && (
                  <div className="flex items-start mb-6 animate-in slide-in-from-left-4 duration-300">
                    <div className="bg-white px-5 py-3.5 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-3">
                      <div className="flex gap-1.5">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0s]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Input Area */}
          {!showAppointments && (
            <div className="p-4 bg-white border-t border-slate-100 shrink-0">
              <div className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={pendingAppointment ? "Confirm with 'Yes'..." : isBooking ? "Type pet details..." : "Ask Dr. Paws about your pet..."}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 pr-14 text-[14px] font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-all outline-none"
                />
                <button 
                  onClick={() => handleSend()}
                  disabled={!inputValue.trim() || isLoading}
                  className={`absolute right-1.5 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    inputValue.trim() && !isLoading 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  <i className="fas fa-paper-plane text-[13px]"></i>
                </button>
              </div>
              
              <div className="flex justify-between items-center mt-3.5 px-1">
                <button 
                  onClick={() => handleQuickReply("Summarize chat")} 
                  className="text-[10px] text-slate-400 hover:text-indigo-600 font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                >
                  <i className="fas fa-wand-magic-sparkles"></i> 
                  <span>Summarize Talk</span>
                </button>
                <span className="text-[9px] text-slate-300 font-black uppercase tracking-widest">Happy Tails AI</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto w-14 h-14 sm:w-16 sm:h-16 rounded-[24px] flex items-center justify-center shadow-[0_15px_35px_-10px_rgba(79,70,229,0.4)] transition-all duration-500 transform hover:scale-110 active:scale-95 group relative ${
          isOpen ? 'bg-white text-indigo-600 border border-slate-200 rotate-90' : 'bg-indigo-600 text-white animate-bounce-slow'
        }`}
      >
        {isOpen ? (
          <i className="fas fa-times text-xl"></i>
        ) : (
          <div className="relative">
            <i className="fas fa-paw text-2xl group-hover:rotate-12 transition-transform"></i>
            <span className="absolute -top-3.5 -right-3.5 flex h-6 w-6">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-6 w-6 bg-red-500 border-2 border-indigo-600 items-center justify-center text-[10px] font-black text-white shadow-sm">
                1
              </span>
            </span>
          </div>
        )}
      </button>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default ChatWidget;