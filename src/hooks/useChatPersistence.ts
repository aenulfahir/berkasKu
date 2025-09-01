import { useState, useEffect } from 'react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  messages: Message[];
  lastActivity: Date;
}

const STORAGE_KEY = 'berkasKu_chat_history';
const MAX_SESSIONS = 10;
const SESSION_EXPIRY_DAYS = 7;

export const useChatPersistence = () => {
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);

  // Load chat history from localStorage on mount
  useEffect(() => {
    loadChatHistory();
  }, []);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    if (chatHistory.length > 0) {
      saveChatHistory();
    }
  }, [chatHistory]);

  const loadChatHistory = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: ChatSession[] = JSON.parse(stored);
        // Convert timestamp strings back to Date objects
        const sessions = parsed.map(session => ({
          ...session,
          lastActivity: new Date(session.lastActivity),
          messages: session.messages.map(msg => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        
        // Filter out expired sessions
        const validSessions = sessions.filter(session => {
          const daysSinceActivity = (Date.now() - session.lastActivity.getTime()) / (1000 * 60 * 60 * 24);
          return daysSinceActivity <= SESSION_EXPIRY_DAYS;
        });
        
        setChatHistory(validSessions);
        
        // Load the most recent session as current
        if (validSessions.length > 0) {
          const mostRecent = validSessions.sort((a, b) => 
            b.lastActivity.getTime() - a.lastActivity.getTime()
          )[0];
          setCurrentSession(mostRecent);
        }
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const saveChatHistory = () => {
    try {
      // Keep only the most recent sessions
      const sessionsToSave = chatHistory
        .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime())
        .slice(0, MAX_SESSIONS);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionsToSave));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  };

  const createNewSession = (initialMessage?: Message): ChatSession => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      messages: initialMessage ? [initialMessage] : [],
      lastActivity: new Date()
    };
    
    setCurrentSession(newSession);
    setChatHistory(prev => [newSession, ...prev]);
    
    return newSession;
  };

  const addMessageToSession = (message: Message) => {
    if (!currentSession) {
      // Create new session if none exists
      const newSession = createNewSession(message);
      return newSession;
    }
    
    const updatedSession: ChatSession = {
      ...currentSession,
      messages: [...currentSession.messages, message],
      lastActivity: new Date()
    };
    
    setCurrentSession(updatedSession);
    setChatHistory(prev => 
      prev.map(session => 
        session.id === updatedSession.id ? updatedSession : session
      )
    );
    
    return updatedSession;
  };

  const loadSession = (sessionId: string) => {
    const session = chatHistory.find(s => s.id === sessionId);
    if (session) {
      setCurrentSession(session);
      return session;
    }
    return null;
  };

  const deleteSession = (sessionId: string) => {
    setChatHistory(prev => prev.filter(s => s.id !== sessionId));
    if (currentSession?.id === sessionId) {
      setCurrentSession(null);
    }
  };

  const clearAllHistory = () => {
    setChatHistory([]);
    setCurrentSession(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const getRecentContext = (maxMessages: number = 5): string[] => {
    if (!currentSession) return [];
    
    return currentSession.messages
      .slice(-maxMessages)
      .map(msg => msg.text);
  };

  const getSessionSummary = (session: ChatSession): string => {
    if (session.messages.length === 0) return 'Empty conversation';
    
    const firstUserMessage = session.messages.find(msg => msg.isUser);
    if (firstUserMessage) {
      return firstUserMessage.text.length > 50 
        ? firstUserMessage.text.substring(0, 50) + '...'
        : firstUserMessage.text;
    }
    
    return `Conversation from ${session.lastActivity.toLocaleDateString()}`;
  };

  return {
    currentSession,
    chatHistory,
    createNewSession,
    addMessageToSession,
    loadSession,
    deleteSession,
    clearAllHistory,
    getRecentContext,
    getSessionSummary
  };
};

export type { Message, ChatSession };