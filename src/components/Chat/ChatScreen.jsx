import { useEffect, useRef } from "react";
import Message from "./Message";
import MessageInput from "./MessageInput";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { FiMessageSquare } from "react-icons/fi";

const ChatScreen = ({
  messages,
  onSendMessage,
  currentChat,
  currentUser,
  isLoading = false,
}) => {
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const getOtherUser = () => {
    if (!currentChat?.otherUser) {
      return { username: "Unknown" };
    }
    return currentChat.otherUser;
  };

  const otherUser = getOtherUser();

  if (!currentChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50">
        <div className="text-center max-w-md px-4">
          <FiMessageSquare className="h-16 w-16 text-gray-300 mb-4 mx-auto" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Welcome to Chat App
          </h3>
          <p className="text-gray-500 mb-4">
            Search for users to start chatting with them. Click on a user from
            search results to initiate a conversation.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Search for users in the sidebar</li>
              <li>• Click on a user to start a chat</li>
              <li>• The user will appear in your Recent Chats</li>
              <li>• Click on a recent chat to open it</li>
              <li>• Send your first message to begin conversation</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50">
      {/* Chat header */}
      <div className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="flex items-center">
          <div className="relative">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-semibold">
                {otherUser.username?.[0]?.toUpperCase() || "U"}
              </span>
            </div>
            {otherUser.isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            )}
          </div>

          <div className="ml-3">
            <h2 className="font-semibold text-gray-900">
              {otherUser.username}
            </h2>
            <p className="text-sm text-gray-500">
              {otherUser.isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div ref={containerRef} className="flex-1 overflow-y-auto p-4">
        {isLoading && messages.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <LoadingSpinner size="lg" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <FiMessageSquare className="h-12 w-12 mb-3" />
            <p className="font-medium mb-2">No messages yet</p>
            <p className="text-sm mb-4">Start the conversation!</p>
            <div className="bg-gray-100 rounded-lg p-4 max-w-xs text-sm">
              <p className="text-gray-600 mb-2">
                💡 <strong>Tips for starting a conversation:</strong>
              </p>
              <ul className="text-gray-500 space-y-1">
                <li>• Say hello and introduce yourself</li>
                <li>• Ask how their day is going</li>
                <li>• Mention something from their profile</li>
                <li>• Keep it friendly and respectful</li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {/* Date separator example */}
            <div className="text-center my-4">
              <span className="px-3 py-1 bg-gray-200 text-gray-600 text-xs rounded-full">
                Today
              </span>
            </div>

            {messages.map((message) => (
              <Message
                key={message.id}
                message={message}
                isOwnMessage={message.senderId === currentUser.uid}
                senderName={
                  message.senderId === currentUser.uid
                    ? "You"
                    : otherUser.username
                }
              />
            ))}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message input */}
      <MessageInput
        onSendMessage={onSendMessage}
        disabled={isLoading}
        isLoading={isLoading}
      />
    </div>
  );
};

export default ChatScreen;
