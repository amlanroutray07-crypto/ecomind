import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // For Local Mock Auth
  const LOCAL_USERS_KEY = 'ecomind_mock_users';
  const LOCAL_SESSION_KEY = 'ecomind_mock_session';

  async function signup(email, password, displayName) {
    if (isFirebaseConfigured) {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName });
      setCurrentUser({ ...userCredential.user, displayName });
      return userCredential.user;
    } else {
      // Mock local signup
      const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
      if (users[email]) throw new Error("Email already in use");
      
      const newUser = { uid: `local-${Date.now()}`, email, displayName };
      users[email] = { ...newUser, password }; // Note: plaintext password for local mock only!
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(newUser));
      setCurrentUser(newUser);
      return newUser;
    }
  }

  async function login(email, password) {
    if (isFirebaseConfigured) {
      return signInWithEmailAndPassword(auth, email, password);
    } else {
      // Mock local login
      const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
      const user = users[email];
      if (!user || user.password !== password) {
        throw new Error("Invalid email or password");
      }
      const sessionUser = { uid: user.uid, email: user.email, displayName: user.displayName };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
      setCurrentUser(sessionUser);
      return sessionUser;
    }
  }

  function logout() {
    if (isFirebaseConfigured) {
      return signOut(auth);
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setCurrentUser(null);
    }
  }

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Mock session check
      const session = localStorage.getItem(LOCAL_SESSION_KEY);
      if (session) {
        setCurrentUser(JSON.parse(session));
      }
      setLoading(false);
    }
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    isMockMode: !isFirebaseConfigured
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
