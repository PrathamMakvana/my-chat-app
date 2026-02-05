import { useState, useEffect, useRef } from "react";
import { FiSearch, FiMessageSquare, FiClock, FiCheck } from "react-icons/fi";
import { useUsers } from "../../hooks/useUsers";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { format } from "date-fns";

const Sidebar = ({
  isOpen,
  onClose,
  chats,
  onSelectChat,
  onStartNewChat,
  currentUser,
  currentChatId,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [recentlyStartedChats, setRecentlyStartedChats] = useState(new Set());
  const { searchResults, searchLoading, searchUsers, clearSearch } = useUsers(
    currentUser?.uid,
  );
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (searchTerm.trim()) {
        searchUsers(searchTerm);
      } else {
        clearSearch();
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  useEffect(() => {
    // Clear recently started chats after 3 seconds
    if (recentlyStartedChats.size > 0) {
      const timer = setTimeout(() => {
        setRecentlyStartedChats(new Set());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [recentlyStartedChats]);

  const handleStartNewChat = async (userId, username) => {
    const success = await onStartNewChat(userId);
    if (success) {
      // Add to recently started chats
      setRecentlyStartedChats((prev) => new Set([...prev, userId]));

      // Clear search after a delay to show feedback
      setTimeout(() => {
        setSearchTerm("");
        clearSearch();
      }, 1000);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return format(date, "HH:mm");
    } catch {
      return "";
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      const isYesterday =
        new Date(now.setDate(now.getDate() - 1)).toDateString() ===
        date.toDateString();

      if (isToday) return "Today";
      if (isYesterday) return "Yesterday";
      return format(date, "dd/MM/yy");
    } catch {
      return "";
    }
  };

  const truncateText = (text, maxLength = 30) => {
    if (!text) return "";
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  };

  // Check if user is in existing chats
  const isExistingChat = (userId) => {
    return chats.some((chat) => chat.otherUser && chat.otherUser.id === userId);
  };

  // Get existing chat for user
  const getExistingChat = (userId) => {
    return chats.find((chat) => chat.otherUser && chat.otherUser.id === userId);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:translate-x-0 w-80 bg-white shadow-xl z-40 flex flex-col transition-transform duration-300 ease-in-out`}
      >
        {/* Search bar */}
        <div className="p-4 border-b">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Search results */}
        {searchTerm && (
          <div className="flex-1 overflow-y-auto border-b">
            <div className="p-2">
              <h3 className="px-2 py-2 text-sm font-semibold text-gray-500">
                Search Results
              </h3>

              {searchLoading ? (
                <div className="flex justify-center py-4">
                  <LoadingSpinner size="sm" />
                </div>
              ) : searchResults.length > 0 ? (
                <ul>
                  {searchResults.map((user) => {
                    const isExisting = isExistingChat(user.id);
                    const existingChat = isExisting
                      ? getExistingChat(user.id)
                      : null;
                    const isRecentlyStarted = recentlyStartedChats.has(user.id);

                    return (
                      <li key={user.id}>
                        <button
                          onClick={() => {
                            if (isExisting && existingChat) {
                              // If chat exists, select it
                              onSelectChat(existingChat);
                              if (window.innerWidth < 1024) onClose();
                            } else {
                              // Start new chat
                              handleStartNewChat(user.id, user.username);
                            }
                          }}
                          className={`w-full flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors ${
                            existingChat?.id === currentChatId
                              ? "bg-primary-50"
                              : ""
                          }`}
                          disabled={isRecentlyStarted}
                        >
                          <div className="flex-shrink-0 relative">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                              <span className="text-primary-600 font-semibold">
                                {user.username?.[0]?.toUpperCase() || "U"}
                              </span>
                            </div>
                            {user.isOnline && (
                              <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-white"></div>
                            )}
                          </div>
                          <div className="ml-3 flex-1 text-left">
                            <div className="flex justify-between items-center">
                              <p className="font-medium text-gray-900">
                                {user.username}
                              </p>
                              {isRecentlyStarted && (
                                <FiCheck className="text-green-500" />
                              )}
                            </div>
                            <p className="text-sm text-gray-500">
                              {isExisting
                                ? "Open existing chat"
                                : "Start new chat"}
                            </p>
                          </div>
                          {isRecentlyStarted ? (
                            <span className="text-xs text-green-600 font-medium">
                              Started
                            </span>
                          ) : (
                            <FiMessageSquare className="text-gray-400" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No users found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-2">
            <h3 className="px-2 py-2 text-sm font-semibold text-gray-500">
              Recent Chats {chats.length > 0 && `(${chats.length})`}
            </h3>

            {chats.length === 0 ? (
              <div className="text-center py-8">
                <FiMessageSquare className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-2 text-gray-500">No chats yet</p>
                <p className="text-sm text-gray-400">
                  Search for users to start chatting
                </p>
              </div>
            ) : (
              <ul>
                {chats.map((chat) => (
                  <li key={chat.id}>
                    <button
                      onClick={() => {
                        onSelectChat(chat);
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={`w-full flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors ${
                        chat.id === currentChatId
                          ? "bg-primary-50 border-l-4 border-primary-500"
                          : ""
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-600 font-semibold text-lg">
                            {chat.otherUser?.username?.[0]?.toUpperCase() ||
                              "U"}
                          </span>
                        </div>
                        {chat.otherUser?.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>

                      <div className="ml-3 flex-1 text-left overflow-hidden">
                        <div className="flex justify-between items-baseline">
                          <p className="font-medium text-gray-900 truncate">
                            {chat.otherUser?.username || "Unknown"}
                          </p>
                          <div className="flex items-center text-xs text-gray-500 ml-2">
                            <FiClock className="mr-1" size={12} />
                            {formatDate(chat.lastMessageTime)}
                          </div>
                        </div>

                        <p className="text-sm text-gray-500 truncate">
                          {truncateText(chat.lastMessage, 25)}
                        </p>

                        {/* Unread indicator */}
                        {chat.lastMessageTime &&
                          chat.lastRead &&
                          chat.lastMessageTime > chat.lastRead && (
                            <div className="mt-1">
                              <span className="inline-block w-2 h-2 bg-primary-600 rounded-full"></span>
                            </div>
                          )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* User info */}
        {currentUser && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {currentUser.username?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">
                  {currentUser.username}
                </p>
                <p className="text-sm text-gray-500">{currentUser.email}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Sidebar;
