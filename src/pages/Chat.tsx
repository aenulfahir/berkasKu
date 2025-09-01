import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Paperclip, MoreVertical, Trash2, Copy, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ChatService, ChatMessage, ChatSession } from '../services/chatService';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  isTyping?: boolean;
}

const Chat: React.FC = () => {
  const { authState } = useAuth();
  const { language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { user } = authState;
  const chatService = new ChatService();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load or create chat session
  useEffect(() => {
    const initializeChat = async () => {
      if (!user?.id) return;

      try {
        setIsLoadingHistory(true);
        setError(null);

        // Try to get existing session or create new one
        let session = await chatService.getLatestSession(user.id);
        
        if (!session) {
          session = await chatService.createSession({
            userId: user.id,
            title: language === 'id' ? 'Obrolan Baru' : 'New Chat'
          });
        }

        setCurrentSession(session);

        // Load messages for this session
        const sessionMessages = await chatService.getMessages(session.id);
        
        // Convert ChatMessage to Message format
        const convertedMessages: Message[] = sessionMessages.map(msg => ({
          id: msg.id,
          content: msg.content,
          sender: msg.role === 'user' ? 'user' : 'assistant',
          timestamp: new Date(msg.createdAt)
        }));

        // Add welcome message if no messages exist
        if (convertedMessages.length === 0) {
          const welcomeMessage: Message = {
            id: 'welcome',
            content: language === 'id' 
              ? 'Halo! Saya adalah asisten BerkasKu. Saya dapat membantu Anda dengan pertanyaan tentang dokumen, pengingat, dan fitur aplikasi lainnya. Ada yang bisa saya bantu?'
              : 'Hello! I am BerkasKu assistant. I can help you with questions about documents, reminders, and other app features. How can I assist you?',
            sender: 'assistant',
            timestamp: new Date()
          };
          
          // Save welcome message to database
          await chatService.addMessage(session.id, {
            role: 'assistant',
            content: welcomeMessage.content
          });
          
          setMessages([welcomeMessage]);
        } else {
          setMessages(convertedMessages);
        }
      } catch (err) {
        console.error('Error initializing chat:', err);
        setError(language === 'id' ? 'Gagal memuat riwayat obrolan' : 'Failed to load chat history');
        
        // Fallback to local welcome message
        const welcomeMessage: Message = {
          id: 'welcome-fallback',
          content: language === 'id' 
            ? 'Halo! Saya adalah asisten BerkasKu. Saya dapat membantu Anda dengan pertanyaan tentang dokumen, pengingat, dan fitur aplikasi lainnya. Ada yang bisa saya bantu?'
            : 'Hello! I am BerkasKu assistant. I can help you with questions about documents, reminders, and other app features. How can I assist you?',
          sender: 'assistant',
          timestamp: new Date()
        };
        setMessages([welcomeMessage]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    initializeChat();
  }, [user?.id, language]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !currentSession) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Save user message to database
      await chatService.addMessage(currentSession.id, {
        role: 'user',
        content: userMessage.content
      });

      // Add typing indicator
      const typingMessage: Message = {
        id: 'typing',
        content: '',
        sender: 'assistant',
        timestamp: new Date(),
        isTyping: true
      };
      setMessages(prev => [...prev, typingMessage]);

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Remove typing indicator and add response
      setMessages(prev => {
        const withoutTyping = prev.filter(msg => msg.id !== 'typing');
        const assistantResponse = getAssistantResponse(userMessage.content);
        const assistantMessage: Message = {
          id: Date.now().toString(),
          content: assistantResponse,
          sender: 'assistant',
          timestamp: new Date()
        };
        
        // Save assistant message to database
        chatService.addMessage(currentSession.id, {
          role: 'assistant',
          content: assistantResponse
        }).catch(err => console.error('Error saving assistant message:', err));
        
        return [...withoutTyping, assistantMessage];
      });
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.filter(msg => msg.id !== 'typing'));
      setError(language === 'id' ? 'Gagal mengirim pesan' : 'Failed to send message');
      // Remove the user message if saving failed
      setMessages(prev => prev.filter(msg => msg.id !== userMessage.id));
      setInputMessage(userMessage.content); // Restore the input
    } finally {
      setIsLoading(false);
    }
  };

  const getAssistantResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('dokumen') || input.includes('document')) {
      return language === 'id'
        ? 'Saya dapat membantu Anda mengelola dokumen. Anda dapat menambah dokumen baru, melihat status kedaluwarsa, mengatur pengingat, dan mencari dokumen tertentu. Apakah ada dokumen khusus yang ingin Anda kelola?'
        : 'I can help you manage documents. You can add new documents, view expiration status, set reminders, and search for specific documents. Is there a particular document you\'d like to manage?';
    }
    
    if (input.includes('pengingat') || input.includes('reminder')) {
      return language === 'id'
        ? 'Fitur pengingat membantu Anda melacak dokumen yang akan kedaluwarsa. Anda dapat mengatur pengingat otomatis dan menerima notifikasi email. Ingin saya jelaskan cara mengatur pengingat?'
        : 'The reminder feature helps you track documents that are about to expire. You can set automatic reminders and receive email notifications. Would you like me to explain how to set up reminders?';
    }
    
    if (input.includes('cara') || input.includes('how')) {
      return language === 'id'
        ? 'Saya siap membantu menjelaskan cara menggunakan fitur-fitur BerkasKu. Anda bisa bertanya tentang cara menambah dokumen, mengatur pengingat, mengubah pengaturan, atau fitur lainnya. Apa yang ingin Anda pelajari?'
        : 'I\'m ready to help explain how to use BerkasKu features. You can ask about how to add documents, set reminders, change settings, or other features. What would you like to learn?';
    }
    
    if (input.includes('terima kasih') || input.includes('thank')) {
      return language === 'id'
        ? 'Sama-sama! Senang bisa membantu Anda. Jika ada pertanyaan lain tentang BerkasKu, jangan ragu untuk bertanya.'
        : 'You\'re welcome! Happy to help you. If you have any other questions about BerkasKu, feel free to ask.';
    }
    
    return language === 'id'
      ? 'Terima kasih atas pertanyaan Anda. Saya dapat membantu dengan berbagai topik terkait BerkasKu seperti pengelolaan dokumen, pengingat, pengaturan, dan fitur lainnya. Bisakah Anda memberikan detail lebih spesifik tentang apa yang Anda butuhkan?'
      : 'Thank you for your question. I can help with various BerkasKu topics such as document management, reminders, settings, and other features. Could you provide more specific details about what you need?';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = async () => {
    if (!currentSession) return;

    try {
      // Clear messages from database
      await chatService.clearMessages(currentSession.id);
      
      // Add welcome message back
      const welcomeMessage: Message = {
        id: 'welcome-new',
        content: language === 'id' 
          ? 'Halo! Saya adalah asisten BerkasKu. Saya dapat membantu Anda dengan pertanyaan tentang dokumen, pengingat, dan fitur aplikasi lainnya. Ada yang bisa saya bantu?'
          : 'Hello! I am BerkasKu assistant. I can help you with questions about documents, reminders, and other app features. How can I assist you?',
        sender: 'assistant',
        timestamp: new Date()
      };
      
      // Save welcome message to database
      await chatService.addMessage(currentSession.id, {
        role: 'assistant',
        content: welcomeMessage.content
      });
      
      setMessages([welcomeMessage]);
    } catch (err) {
      console.error('Error clearing chat:', err);
      setError(language === 'id' ? 'Gagal menghapus obrolan' : 'Failed to clear chat');
    }
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                {language === 'id' ? 'Chat dengan Asisten' : 'Chat with Assistant'}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {language === 'id' ? 'Tanyakan apa saja tentang BerkasKu' : 'Ask anything about BerkasKu'}
              </p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title={language === 'id' ? 'Hapus Chat' : 'Clear Chat'}
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 mx-4 mt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 dark:hover:text-red-300"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {isLoadingHistory ? (
            // Loading skeleton
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}>
                {message.sender === 'user' ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>
              
              <div className={`flex-1 max-w-3xl ${
                message.sender === 'user' ? 'text-right' : 'text-left'
              }`}>
                <div className={`inline-block p-3 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'
                }`}>
                  {message.isTyping ? (
                    <div className="flex items-center space-x-1">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-500 ml-2">
                        {language === 'id' ? 'Mengetik...' : 'Typing...'}
                      </span>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  )}
                </div>
                
                <div className={`flex items-center mt-1 space-x-2 text-xs text-gray-500 dark:text-gray-400 ${
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}>
                  <span>{message.timestamp.toLocaleTimeString(language === 'id' ? 'id-ID' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                  {!message.isTyping && (
                    <button
                      onClick={() => copyMessage(message.content)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                      title={language === 'id' ? 'Salin' : 'Copy'}
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={language === 'id' ? 'Ketik pesan Anda...' : 'Type your message...'}
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                rows={1}
                style={{ minHeight: '48px', maxHeight: '120px' }}
                disabled={isLoading}
              />
              <button
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title={language === 'id' ? 'Lampirkan File' : 'Attach File'}
              >
                <Paperclip className="h-5 w-5" />
              </button>
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center justify-center"
              title={language === 'id' ? 'Kirim' : 'Send'}
            >
              {isLoading ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
          
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
            {language === 'id' 
              ? 'Tekan Enter untuk mengirim, Shift+Enter untuk baris baru'
              : 'Press Enter to send, Shift+Enter for new line'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;