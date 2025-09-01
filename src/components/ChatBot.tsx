import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot, User, Minimize2, History, HelpCircle, ThumbsUp, ThumbsDown, Copy, Smile } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { aiService } from '../services/aiService';
import { useChatPersistence, type Message } from '../hooks/useChatPersistence';

interface ChatBotProps {
  className?: string;
}

const ChatBot: React.FC<ChatBotProps> = ({ className = '' }) => {
  const { language } = useLanguage();
  const { theme } = useTheme();

  // Quick replies untuk interaksi yang lebih cepat
  const quickReplies = [
    { id: 1, text: language === 'id' ? '📄 Cara upload dokumen?' : '📄 How to upload documents?', emoji: '📄' },
    { id: 2, text: language === 'id' ? '🔍 Cara mencari dokumen?' : '🔍 How to search documents?', emoji: '🔍' },
    { id: 3, text: language === 'id' ? '🗂️ Organisir dokumen' : '🗂️ Organize documents', emoji: '🗂️' },
    { id: 4, text: language === 'id' ? '⚙️ Pengaturan aplikasi' : '⚙️ App settings', emoji: '⚙️' },
    { id: 5, text: language === 'id' ? '💡 Tips & trik' : '💡 Tips & tricks', emoji: '💡' }
  ];

  // Emoji reactions untuk feedback
  const emojiReactions = ['👍', '👎', '❤️', '😊', '🤔', '👏'];

  // Typing indicator component
  const TypingIndicator = () => (
    <div className={`flex items-center space-x-2 p-3 rounded-lg max-w-xs ${
      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
    }`}>
      <Bot className="w-4 h-4 text-blue-500" />
      <div className="flex space-x-1">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
      <span className={`text-sm ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
      }`}>
        {language === 'id' ? 'Mengetik...' : 'Typing...'}
      </span>
    </div>
   );

  // Message reactions component
  const MessageReactions = ({ messageId }: { messageId: string }) => {
    const [selectedReaction, setSelectedReaction] = useState<string | null>(null);
    const [showReactions, setShowReactions] = useState(false);

    const handleReaction = (emoji: string) => {
      setSelectedReaction(emoji);
      setShowReactions(false);
      // Here you could save the reaction to localStorage or send to analytics
      console.log(`Reaction ${emoji} for message ${messageId}`);
    };

    return (
      <div className="relative">
        <button
          onClick={() => setShowReactions(!showReactions)}
          className={`p-1 rounded-full transition-all duration-200 hover:scale-110 ${
            theme === 'dark' ? 'hover:bg-gray-600' : 'hover:bg-gray-200'
          }`}
        >
          {selectedReaction || '😊'}
        </button>
        {showReactions && (
          <div className={`absolute bottom-8 left-0 flex space-x-1 p-2 rounded-lg shadow-lg z-10 ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-white'
          }`}>
            {emojiReactions.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="p-1 hover:scale-125 transition-transform duration-200"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };


  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [faqSuggestions, setFaqSuggestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    currentSession,
    chatHistory,
    createNewSession,
    addMessageToSession,
    loadSession,
    deleteSession,
    clearAllHistory,
    getRecentContext,
    getSessionSummary
  } = useChatPersistence();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages]);

  // Load FAQ suggestions when component mounts
  useEffect(() => {
    const loadFAQ = async () => {
      try {
        const suggestions = await aiService.getFAQSuggestions();
        setFaqSuggestions(suggestions);
      } catch (error) {
        console.error('Failed to load FAQ suggestions:', error);
        // Set default FAQ suggestions if API fails
        setFaqSuggestions([
          language === 'id' ? 'Bagaimana cara upload dokumen?' : 'How to upload documents?',
          language === 'id' ? 'Apa saja format file yang didukung?' : 'What file formats are supported?',
          language === 'id' ? 'Bagaimana cara mencari dokumen?' : 'How to search documents?'
        ]);
      }
    };
    loadFAQ();
    
    // Create initial session if none exists and ensure quick replies are shown
    if (!currentSession && isOpen) {
      createNewSession();
      setShowQuickReplies(true);
    }
  }, [isOpen, language]);

  // Focus input when chat opens and ensure proper initialization
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, isMinimized]);

  // Reset quick replies when starting new conversation
  useEffect(() => {
    if (currentSession && currentSession.messages.length > 0) {
      setShowQuickReplies(false);
    } else {
      setShowQuickReplies(true);
    }
  }, [currentSession?.messages?.length]);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputText.trim();
    if (!messageText) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      isUser: true,
      timestamp: new Date()
    };

    addMessageToSession(userMessage);
    setInputText('');
    setIsTyping(true);
    setShowQuickReplies(false);

    // Simulate typing delay for more natural feel
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    try {
      // Get recent context for better AI responses
      const context = getRecentContext(5);
      const enhancedPrompt = `Kamu adalah BerkasKu Assistant, asisten AI yang ramah dan membantu untuk aplikasi manajemen dokumen. Berikan jawaban yang informatif, ramah, dan gunakan emoji yang sesuai. Jika memungkinkan, berikan tips praktis atau saran yang berguna. Pertanyaan: ${messageText}`;
      const response = await aiService.getChatResponse(enhancedPrompt, context);

      // Add bot response
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        isUser: false,
        timestamp: new Date()
      };

      addMessageToSession(botMessage);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: language === 'id' 
          ? '😅 Maaf, saya sedang mengalami gangguan teknis. Coba lagi dalam beberapa saat ya!' 
          : '😅 Sorry, I\'m experiencing technical difficulties. Please try again in a moment!',
        isUser: false,
        timestamp: new Date()
      };
      addMessageToSession(errorMessage);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) {
    return (
      <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
        <button
          onClick={() => setIsOpen(true)}
          className={`
            w-14 h-14 rounded-full shadow-lg transition-all duration-300 hover:scale-110
            ${theme === 'dark' 
              ? 'bg-blue-600 hover:bg-blue-700' 
              : 'bg-blue-500 hover:bg-blue-600'
            }
            flex items-center justify-center text-white
          `}
        >
          <MessageCircle size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
      <div className={`
        w-80 h-96 rounded-lg shadow-2xl transition-all duration-300
        ${theme === 'dark' 
          ? 'bg-gray-800 border border-gray-700' 
          : 'bg-white border border-gray-200'
        }
        ${isMinimized ? 'h-12' : 'h-96'}
      `}>
        {/* Header */}
        <div className={`
          flex items-center justify-between p-4 rounded-t-lg
          ${theme === 'dark' 
            ? 'bg-gray-700 border-b border-gray-600' 
            : 'bg-gray-50 border-b border-gray-200'
          }
        `}>
          <div className="flex items-center space-x-2">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center
              ${theme === 'dark' ? 'bg-blue-600' : 'bg-blue-500'}
            `}>
              <Bot size={16} className="text-white" />
            </div>
            <div>
              <h3 className={`font-medium text-sm ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                BerkasKu Assistant
              </h3>
              <p className={`text-xs ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {language === 'id' ? 'Online' : 'Online'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`
                p-1 rounded hover:bg-opacity-20 hover:bg-gray-500 transition-colors
                ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}
              `}
              title={language === 'id' ? 'Riwayat Chat' : 'Chat History'}
            >
              <History size={16} />
            </button>
            <button
              onClick={() => createNewSession()}
              className={`
                p-1 rounded hover:bg-opacity-20 hover:bg-gray-500 transition-colors
                ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}
              `}
              title={language === 'id' ? 'Chat Baru' : 'New Chat'}
            >
              <MessageCircle size={16} />
            </button>
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className={`
                p-1 rounded hover:bg-opacity-20 hover:bg-gray-500 transition-colors
                ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}
              `}
            >
              <Minimize2 size={16} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className={`
                p-1 rounded hover:bg-opacity-20 hover:bg-gray-500 transition-colors
                ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}
              `}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Chat History or Messages */}
            {showHistory ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-2 h-64">
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-medium ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {language === 'id' ? 'Riwayat Chat' : 'Chat History'}
                  </h3>
                  {chatHistory.length > 0 && (
                    <button
                      onClick={clearAllHistory}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      {language === 'id' ? 'Hapus Semua' : 'Clear All'}
                    </button>
                  )}
                </div>
                
                {chatHistory.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <History size={32} className="mx-auto mb-2 opacity-50" />
                    <p className="text-sm">
                      {language === 'id' ? 'Belum ada riwayat chat' : 'No chat history yet'}
                    </p>
                  </div>
                ) : (
                  chatHistory.map((session) => (
                    <div
                      key={session.id}
                      className={`p-3 rounded-lg border cursor-pointer hover:bg-opacity-50 transition-colors ${
                        currentSession?.id === session.id
                          ? theme === 'dark'
                            ? 'border-blue-500 bg-blue-900 bg-opacity-20'
                            : 'border-blue-500 bg-blue-50'
                          : theme === 'dark'
                          ? 'border-gray-600 bg-gray-700 hover:bg-gray-600'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                      onClick={() => loadSession(session.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium truncate ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {getSessionSummary(session)}
                          </p>
                          <p className={`text-xs mt-1 ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {session.lastActivity.toLocaleDateString()} • {session.messages.length} {language === 'id' ? 'pesan' : 'messages'}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSession(session.id);
                          }}
                          className="ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-3 h-64">
                {/* Welcome message for new sessions */}
                {(!currentSession?.messages || currentSession.messages.length === 0) && (
                  <>
                    <div className="flex justify-start">
                      <div className={`
                        max-w-[80%] rounded-lg p-3 text-sm
                        ${theme === 'dark' 
                          ? 'bg-gray-700 text-gray-100' 
                          : 'bg-gray-100 text-gray-900'
                        }
                      `}>
                        <div className="flex items-start space-x-2">
                          <Bot size={16} className={`mt-0.5 flex-shrink-0 ${
                            theme === 'dark' ? 'text-blue-400' : 'text-blue-500'
                          }`} />
                          <div className="flex-1">
                            <p className="whitespace-pre-wrap">
                              {language === 'id' 
                                ? 'Halo! 👋 Saya asisten BerkasKu. Ada yang bisa saya bantu hari ini?' 
                                : 'Hello! 👋 I\'m BerkasKu assistant. How can I help you today?'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Quick Replies for new sessions */}
                    {showQuickReplies && (
                      <div className="mt-3">
                        <p className={`text-xs mb-2 px-1 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {language === 'id' ? '💡 Pertanyaan populer:' : '💡 Popular questions:'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {quickReplies.map((reply) => (
                            <button
                              key={reply.id}
                              onClick={() => handleSendMessage(reply.text)}
                              className={`px-3 py-2 rounded-lg text-xs transition-all duration-200 hover:scale-105 ${
                                theme === 'dark'
                                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                  : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                              }`}
                            >
                              {reply.emoji} {reply.text.replace(/📄|🔍|🗂️|⚙️|💡/g, '').trim()}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* FAQ Suggestions for new sessions */}
                    {faqSuggestions.length > 0 && (
                      <div className="mt-3">
                        <p className={`text-xs mb-2 px-1 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          {language === 'id' ? '❓ Pertanyaan umum:' : '❓ Common questions:'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {faqSuggestions.slice(0, 3).map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => handleSendMessage(suggestion)}
                              className={`
                                text-xs px-3 py-2 rounded-lg transition-all duration-200 hover:scale-105
                                ${theme === 'dark'
                                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }
                              `}
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                {(currentSession?.messages || []).map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`
                      max-w-[80%] rounded-lg p-3 text-sm
                      ${message.isUser
                        ? theme === 'dark'
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-500 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-100'
                          : 'bg-gray-100 text-gray-900'
                      }
                    `}>
                      <div className="flex items-start space-x-2">
                        {!message.isUser && (
                          <Bot size={16} className={`mt-0.5 flex-shrink-0 ${
                            theme === 'dark' ? 'text-blue-400' : 'text-blue-500'
                          }`} />
                        )}
                        <div className="flex-1">
                          <p className="whitespace-pre-wrap">{message.text}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className={`text-xs opacity-70`}>
                              {formatTime(message.timestamp)}
                            </p>
                            {!message.isUser && (
                              <MessageReactions messageId={message.id} />
                            )}
                          </div>
                        </div>
                        {message.isUser && (
                          <User size={16} className="mt-0.5 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <TypingIndicator />
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}



            {/* Input */}
            <div className={`p-4 border-t ${
              theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
            }`}>
              <div className="flex space-x-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={language === 'id' ? 'Ketik pesan...' : 'Type a message...'}
                  className={`
                    flex-1 px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2
                    ${theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-blue-500'
                    }
                  `}
                  disabled={isTyping}
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || isTyping}
                  className={`
                    p-2 rounded-lg transition-colors disabled:opacity-50
                    ${theme === 'dark'
                      ? 'bg-blue-600 hover:bg-blue-700 disabled:hover:bg-blue-600'
                      : 'bg-blue-500 hover:bg-blue-600 disabled:hover:bg-blue-500'
                    }
                    text-white
                  `}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatBot;