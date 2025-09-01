import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import ChatBot from './ChatBot';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <Header />
      <main>
        <Outlet />
      </main>
      {/* AI Chatbot - only show when authenticated */}
      <ChatBot />
    </div>
  );
};

export default Layout;