import { useState, useEffect } from "react";
import {
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth, googleProvider, githubProvider } from "@/lib/firebase";
import { firestoreService } from "@/services/firestore";
import { useNavigate } from "react-router-dom";

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [loading, setLoading] = useState(!auth.currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const mapAuthError = (error: { code?: string; message?: string }) => {
    if (error.code === "auth/unauthorized-domain") {
      return new Error(
        "Domain is not authorized in Firebase. Add this hostname under Firebase Authentication settings."
      );
    }
    if (error.code === "auth/popup-closed-by-user") {
      return new Error("Sign-in window closed before completion.");
    }
    if (error.code === "auth/popup-blocked") {
      return new Error("Popup blocked by browser. Allow popups for this site and retry.");
    }
    return new Error(error.message || "Authentication failed. Please retry.");
  };

  const signInWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      try {
        await firestoreService.createUserProfile(res.user.uid, {
          displayName: res.user.displayName,
          email: res.user.email,
          photoURL: res.user.photoURL,
        });
      } catch (profileErr) {
        console.warn("Profile initialization warning:", profileErr);
      }
      navigate("/user");
      return res.user;
    } catch (err: unknown) {
      throw mapAuthError(err as { code?: string; message?: string });
    }
  };

  const signInWithGithub = async () => {
    try {
      const res = await signInWithPopup(auth, githubProvider);
      try {
        await firestoreService.createUserProfile(res.user.uid, {
          displayName: res.user.displayName,
          email: res.user.email,
          photoURL: res.user.photoURL,
        });
      } catch (profileErr) {
        console.warn("Profile initialization warning:", profileErr);
      }
      navigate("/user");
      return res.user;
    } catch (err: unknown) {
      throw mapAuthError(err as { code?: string; message?: string });
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    navigate("/");
  };

  return {
    user,
    loading,
    signInWithGoogle,
    signInWithGithub,
    signOut,
  };
}
