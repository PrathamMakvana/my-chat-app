import { useState, useCallback } from "react";
import {
  searchUsersByUsername,
  getUserByUsername,
} from "../firebase/firestore";

export const useUsers = (currentUserId) => {
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const searchUsers = useCallback(
    async (searchTerm) => {
      if (!searchTerm.trim() || !currentUserId) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);
      try {
        const users = await searchUsersByUsername(searchTerm, currentUserId);
        setSearchResults(users);
      } catch (error) {
        console.error("Error searching users:", error);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    },
    [currentUserId],
  );

  const getUser = useCallback(async (username) => {
    if (!username) return null;

    try {
      const user = await getUserByUsername(username);
      return user;
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  }, []);

  return {
    searchResults,
    searchLoading,
    searchUsers,
    getUser,
    clearSearch: () => setSearchResults([]),
  };
};
