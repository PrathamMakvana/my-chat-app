import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useChat } from "./hooks/useChat";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import Header from "./components/Chat/Header";
import Sidebar from "./components/Chat/Sidebar";
import ChatScreen from "./components/Chat/ChatScreen";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const ChatApp = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    chats,
    currentChat,
    messages,
    loading,
    startChat,
    sendMessage,
    selectChat,
  } = useChat(user?.uid);

  useEffect(() => {
    // Close sidebar on desktop when chat is selected
    if (window.innerWidth >= 1024 && currentChat) {
      setSidebarOpen(false);
    }
  }, [currentChat]);

  const handleStartNewChat = async (otherUserId) => {
    return await startChat(otherUserId);
  };

  const handleSendMessage = async (text) => {
    await sendMessage(text);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        title={currentChat?.otherUser?.username || "Chat App"}
        onMenuClick={toggleSidebar}
        showMenu={true}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          chats={chats}
          onSelectChat={selectChat}
          onStartNewChat={handleStartNewChat}
          currentUser={user}
          currentChatId={currentChat?.id}
        />

        <ChatScreen
          messages={messages}
          onSendMessage={handleSendMessage}
          currentChat={currentChat}
          currentUser={user}
          isLoading={loading}
        />
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <ChatApp />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
