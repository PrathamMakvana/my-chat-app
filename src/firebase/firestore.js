import {
  getFirestore,
  collection,
  addDoc,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";
import app from "./config";

const db = getFirestore(app);

// Firestore Schema:
// Collection: 'users' - User profiles
// Collection: 'usernames' - Username to UID mapping
// Collection: 'chats' - Chat rooms
// Collection: 'messages' - Messages within chats

// Get user by username
export const getUserByUsername = async (username) => {
  try {
    const usernameDoc = await getDoc(
      doc(db, "usernames", username.toLowerCase()),
    );
    if (usernameDoc.exists()) {
      const userDoc = await getDoc(doc(db, "users", usernameDoc.data().uid));
      return userDoc.exists() ? userDoc.data() : null;
    }
    return null;
  } catch (error) {
    console.error("Error getting user:", error);
    return null;
  }
};

// Search users by username (partial match)
export const searchUsersByUsername = async (searchTerm, currentUserId) => {
  try {
    // Note: Firestore doesn't support partial string search natively
    // In production, use Algolia or similar for better search
    const usersRef = collection(db, "users");
    const q = query(
      usersRef,
      where("username", ">=", searchTerm),
      where("username", "<=", searchTerm + "\uf8ff"),
      limit(10),
    );

    const snapshot = await getDocs(q);
    const users = [];
    snapshot.forEach((doc) => {
      if (doc.id !== currentUserId) {
        users.push({ id: doc.id, ...doc.data() });
      }
    });
    return users;
  } catch (error) {
    console.error("Error searching users:", error);
    return [];
  }
};

// Get or create chat between two users
// Get or create chat between two users
export const getOrCreateChat = async (user1Id, user2Id) => {
  try {
    console.log("Creating chat between:", user1Id, user2Id);

    // Generate chat ID (sorted to ensure uniqueness)
    const participants = [user1Id, user2Id].sort();
    const chatId = participants.join("_");

    const chatRef = doc(db, "chats", chatId);
    const chatDoc = await getDoc(chatRef);

    if (!chatDoc.exists()) {
      console.log("Creating new chat with ID:", chatId);

      // Create new chat document
      const chatData = {
        participants: participants,
        createdAt: serverTimestamp(),
        lastMessage: "",
        lastMessageTime: serverTimestamp(),
        users: {
          [user1Id]: true,
          [user2Id]: true,
        },
      };

      console.log("Chat data to create:", chatData);

      // Create the chat document
      await setDoc(chatRef, chatData);

      console.log("Chat document created successfully");

      // Add chat reference to users - with simpler structure
      const user1Update = {
        [`chats.${chatId}`]: {
          userId: user2Id,
          lastRead: null,
          createdAt: serverTimestamp(),
        },
      };

      const user2Update = {
        [`chats.${chatId}`]: {
          userId: user1Id,
          lastRead: null,
          createdAt: serverTimestamp(),
        },
      };

      console.log("Updating user documents...");

      // Use updateDoc instead of setDoc to preserve existing data
      await updateDoc(doc(db, "users", user1Id), user1Update);
      await updateDoc(doc(db, "users", user2Id), user2Update);

      console.log("User documents updated successfully");
    } else {
      console.log("Chat already exists:", chatId);
    }

    return chatId;
  } catch (error) {
    console.error("Detailed error creating chat:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    throw error;
  }
};

// Send message
export const sendMessage = async (chatId, senderId, text) => {
  try {
    const messagesRef = collection(db, "chats", chatId, "messages");

    const messageData = {
      senderId,
      text,
      timestamp: serverTimestamp(),
      read: false,
    };

    const docRef = await addDoc(messagesRef, messageData);

    // Update chat last message
    const chatRef = doc(db, "chats", chatId);
    await updateDoc(chatRef, {
      lastMessage: text,
      lastMessageTime: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

// Get messages for a chat (real-time)
export const subscribeToMessages = (chatId, callback) => {
  const messagesRef = collection(db, "chats", chatId, "messages");
  const q = query(messagesRef, orderBy("timestamp", "asc"));

  return onSnapshot(q, (snapshot) => {
    const messages = [];
    snapshot.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    callback(messages);
  });
};

// Get user's chats
export const getUserChats = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) return [];

    const userData = userDoc.data();
    const chats = userData.chats || {};

    const chatPromises = Object.keys(chats).map(async (chatId) => {
      const chatDoc = await getDoc(doc(db, "chats", chatId));
      if (chatDoc.exists()) {
        const chatData = chatDoc.data();
        const otherUserId = chatData.participants.find((id) => id !== userId);
        const otherUserDoc = await getDoc(doc(db, "users", otherUserId));
        const otherUserData = otherUserDoc.exists()
          ? otherUserDoc.data()
          : null;

        return {
          id: chatId,
          ...chatData,
          otherUser: otherUserData,
          lastRead: chats[chatId].lastRead,
        };
      }
      return null;
    });

    const chatList = await Promise.all(chatPromises);
    return chatList
      .filter((chat) => chat !== null)
      .sort((a, b) => {
        const timeA = a.lastMessageTime?.toDate?.() || new Date(0);
        const timeB = b.lastMessageTime?.toDate?.() || new Date(0);
        return timeB - timeA;
      });
  } catch (error) {
    console.error("Error getting user chats:", error);
    return [];
  }
};

// Subscribe to user's chats (real-time)
export const subscribeToUserChats = (userId, callback) => {
  const userRef = doc(db, "users", userId);

  return onSnapshot(userRef, async (docSnap) => {
    if (docSnap.exists()) {
      const userData = docSnap.data();
      const chats = userData.chats || {};

      const chatPromises = Object.keys(chats).map(async (chatId) => {
        const chatDoc = await getDoc(doc(db, "chats", chatId));
        if (chatDoc.exists()) {
          const chatData = chatDoc.data();
          const otherUserId = chatData.participants.find((id) => id !== userId);
          const otherUserDoc = await getDoc(doc(db, "users", otherUserId));
          const otherUserData = otherUserDoc.exists()
            ? otherUserDoc.data()
            : null;

          return {
            id: chatId,
            ...chatData,
            otherUser: otherUserData,
            lastRead: chats[chatId].lastRead,
          };
        }
        return null;
      });

      const chatList = await Promise.all(chatPromises);
      const filteredList = chatList
        .filter((chat) => chat !== null)
        .sort((a, b) => {
          const timeA = a.lastMessageTime?.toDate?.() || new Date(0);
          const timeB = b.lastMessageTime?.toDate?.() || new Date(0);
          return timeB - timeA;
        });

      callback(filteredList);
    }
  });
};

// Mark messages as read
export const markMessagesAsRead = async (chatId, userId) => {
  try {
    const chatRef = doc(db, "chats", chatId);
    const messagesRef = collection(db, "chats", chatId, "messages");

    // Get unread messages
    const q = query(
      messagesRef,
      where("senderId", "!=", userId),
      where("read", "==", false),
    );

    const snapshot = await getDocs(q);
    const updatePromises = snapshot.docs.map((docSnap) =>
      updateDoc(doc(db, "chats", chatId, "messages", docSnap.id), {
        read: true,
      }),
    );

    await Promise.all(updatePromises);

    // Update user's last read timestamp
    await updateDoc(doc(db, "users", userId), {
      [`chats.${chatId}.lastRead`]: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error marking messages as read:", error);
  }
};

export { db };
