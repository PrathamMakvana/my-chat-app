import { useState, useEffect, useCallback } from "react";
import {
  getOrCreateChat,
  sendMessage as sendMessageApi,
  subscribeToMessages,
  markMessagesAsRead,
  getUserChats,
  subscribeToUserChats,
} from "../firebase/firestore";

export const useChat = (userId) => {
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [startingChat, setStartingChat] = useState(false);

  // Load user's chats
  useEffect(() => {
    if (!userId) return;

    const loadChats = async () => {
      setLoading(true);
      const userChats = await getUserChats(userId);
      setChats(userChats);
      setLoading(false);
    };

    loadChats();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToUserChats(userId, (updatedChats) => {
      setChats(updatedChats);
    });

    return unsubscribe;
  }, [userId]);

  // Subscribe to messages for current chat
  useEffect(() => {
    if (!currentChat?.id || !userId) return;

    const unsubscribe = subscribeToMessages(currentChat.id, (newMessages) => {
      setMessages(newMessages);

      // Mark messages as read
      markMessagesAsRead(currentChat.id, userId);
    });

    return unsubscribe;
  }, [currentChat?.id, userId]);

  const startChat = useCallback(
    async (otherUserId) => {
      if (!userId || !otherUserId) {
        console.error("Missing user IDs:", { userId, otherUserId });
        return false;
      }

      setStartingChat(true);
      try {
        console.log("Attempting to start chat with:", otherUserId);
        const chatId = await getOrCreateChat(userId, otherUserId);
        console.log("Chat started successfully, ID:", chatId);

        return true;
      } catch (error) {
        console.error("Detailed error starting chat:", {
          error,
          code: error.code,
          message: error.message,
          userId,
          otherUserId,
        });

        // Check specific error types
        if (error.code === "permission-denied") {
          console.error("Permission denied. Check Firestore rules.");
        } else if (error.code === "not-found") {
          console.error("User document not found.");
        }

        return false;
      } finally {
        setStartingChat(false);
      }
    },
    [userId, chats],
  );

  const sendMessage = useCallback(
    async (text) => {
      if (!currentChat?.id || !userId || !text.trim()) return false;

      try {
        await sendMessageApi(currentChat.id, userId, text.trim());
        return true;
      } catch (error) {
        console.error("Error sending message:", error);
        return false;
      }
    },
    [currentChat?.id, userId],
  );

  const selectChat = useCallback((chat) => {
    setCurrentChat(chat);
  }, []);

  return {
    chats,
    currentChat,
    messages,
    loading,
    startingChat,
    startChat,
    sendMessage,
    selectChat,
    setCurrentChat,
  };
};
