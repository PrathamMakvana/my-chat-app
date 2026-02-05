import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import app from "./config";

const auth = getAuth(app);
const db = getFirestore(app);

// Check if username is unique
export const checkUsernameAvailability = async (username) => {
  try {
    const userDoc = await getDoc(doc(db, "usernames", username.toLowerCase()));
    return !userDoc.exists();
  } catch (error) {
    console.error("Error checking username:", error);
    return false;
  }
};

// Register new user
export const registerUser = async (email, username, password) => {
  try {
    const cleanUsername = username.trim().toLowerCase();

    const isAvailable = await checkUsernameAvailability(cleanUsername);
    if (!isAvailable) {
      throw new Error("Username is already taken");
    }

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    await updateProfile(userCredential.user, {
      displayName: cleanUsername,
    });

    await setDoc(doc(db, "usernames", cleanUsername), {
      uid: userCredential.user.uid,
      email,
      username: cleanUsername,
      createdAt: new Date().toISOString(),
    });

    await setDoc(doc(db, "users", userCredential.user.uid), {
      uid: userCredential.user.uid,
      email,
      username: cleanUsername,
      createdAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      isOnline: true,
    });

    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Login with username (not email)
export const loginWithUsername = async (username, password) => {
  try {
    const cleanUsername = username.trim().toLowerCase();

    const usernameDoc = await getDoc(doc(db, "usernames", cleanUsername));

    if (!usernameDoc.exists()) {
      throw new Error("User not found");
    }

    const { email } = usernameDoc.data();

    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );

    await updateDoc(doc(db, "users", userCredential.user.uid), {
      lastSeen: new Date().toISOString(),
      isOnline: true,
    });

    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    if (auth.currentUser) {
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        isOnline: false,
        lastSeen: new Date().toISOString(),
      });
    }
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    return { success: false, error: error.message };
  }
};

// Get current user
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Auth state observer
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

export { auth };
