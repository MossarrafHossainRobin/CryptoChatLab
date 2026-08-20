"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db, logoutUser, updateUserPresence } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc, setDoc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import {
  Save,
  User,
  Palette,
  Globe,
  Bell,
  ShieldCheck,
  LogOut,
  Trash2,
  Camera,
} from "lucide-react";

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState({
    displayName: "",
    email: "",
    photoURL: "",
  });
  const [preferences, setPreferences] = useState({
    theme: "light",
    language: "en",
    emailNotifications: true,
    pushNotifications: false,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserProfile({
          displayName: data.displayName || "",
          email: data.email || "",
          photoURL: data.photoURL || "",
        });
      }
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const ref = doc(db, "userStates", user.uid);
    getDoc(ref).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setPreferences({
          theme: data.theme || "light",
          language: data.language || "en",
          emailNotifications:
            data.emailNotifications !== undefined
              ? data.emailNotifications
              : true,
          pushNotifications:
            data.pushNotifications !== undefined
              ? data.pushNotifications
              : false,
        });
      }
    });
  }, [user]);

  const showMessage = (msg, type = "success") => {
    setMessage({ text: msg, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName: userProfile.displayName,
        photoURL: userProfile.photoURL,
      });
      showMessage("Profile updated successfully.");
    } catch (error) {
      console.error("Error saving profile:", error);
      showMessage("Failed to save profile.", "danger");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSavingPreferences(true);
    try {
      await setDoc(
        doc(db, "userStates", user.uid),
        {
          theme: preferences.theme,
          language: preferences.language,
        },
        { merge: true }
      );
      showMessage("Preferences saved.");
    } catch (error) {
      console.error("Error saving preferences:", error);
      showMessage("Failed to save preferences.", "danger");
    } finally {
      setSavingPreferences(false);
    }
  };

  const handleSaveNotifications = async () => {
    if (!user) return;
    setSavingNotifications(true);
    try {
      await setDoc(
        doc(db, "userStates", user.uid),
        {
          emailNotifications: preferences.emailNotifications,
          pushNotifications: preferences.pushNotifications,
        },
        { merge: true }
      );
      showMessage("Notification settings saved.");
    } catch (error) {
      console.error("Error saving notifications:", error);
      showMessage("Failed to save notifications.", "danger");
    } finally {
      setSavingNotifications(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
      router.replace("/login");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      showMessage(
        "Account deletion is not available in this demo.",
        "danger"
      );
    }
  };

  if (loading || !user) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page bg-light min-vh-100">
      <section className="settings-header">
        <div className="container py-4">
          <h1 className="h3 fw-bold text-white mb-0">Settings</h1>
          <p className="text-white-50 small mb-0">
            Manage your profile and preferences
          </p>
        </div>
      </section>

      <div className="container py-4">
        {message && (
          <div className={`alert alert-${message.type} shadow-sm`} role="alert">
            {message.text}
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h5 className="fw-semibold mb-4 d-flex align-items-center gap-2">
                  <User size={20} className="text-primary" />
                  Profile Information
                </h5>
                <form onSubmit={handleSaveProfile}>
                  <div className="text-center mb-4">
                    <div className="position-relative d-inline-block">
                      <img
                        src={
                          userProfile.photoURL ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            userProfile.displayName || "User"
                          )}&background=2563eb&color=fff&bold=true`
                        }
                        alt="Profile"
                        className="rounded-circle border border-3 border-light shadow"
                        width="100"
                        height="100"
                        style={{ objectFit: "cover" }}
                      />
                      <label
                        htmlFor="photoURL"
                        className="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle p-2"
                        style={{ cursor: "pointer" }}
                      >
                        <Camera size={16} />
                      </label>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Display Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={userProfile.displayName}
                      onChange={(e) =>
                        setUserProfile({
                          ...userProfile,
                          displayName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={userProfile.email}
                      disabled
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Profile Photo URL
                    </label>
                    <input
                      id="photoURL"
                      type="text"
                      className="form-control"
                      placeholder="https://example.com/photo.jpg"
                      value={userProfile.photoURL}
                      onChange={(e) =>
                        setUserProfile({
                          ...userProfile,
                          photoURL: e.target.value,
                        })
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2"
                    disabled={savingProfile}
                  >
                    {savingProfile ? (
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      ></span>
                    ) : (
                      <Save size={16} />
                    )}
                    Save Profile
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 mb-4">
              <div className="card-body p-4">
                <h5 className="fw-semibold mb-4 d-flex align-items-center gap-2">
                  <Palette size={20} className="text-primary" />
                  Preferences
                </h5>
                <form onSubmit={handleSavePreferences}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Theme</label>
                    <select
                      className="form-select"
                      value={preferences.theme}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          theme: e.target.value,
                        })
                      }
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="system">System Default</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Language</label>
                    <select
                      className="form-select"
                      value={preferences.language}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          language: e.target.value,
                        })
                      }
                    >
                      <option value="en">English</option>
                      <option value="bn">Bengali</option>
                      <option value="es">Spanish</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2"
                    disabled={savingPreferences}
                  >
                    {savingPreferences ? (
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      ></span>
                    ) : (
                      <Save size={16} />
                    )}
                    Save Preferences
                  </button>
                </form>
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 mb-4">
              <div className="card-body p-4">
                <h5 className="fw-semibold mb-4 d-flex align-items-center gap-2">
                  <Bell size={20} className="text-primary" />
                  Notifications
                </h5>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span>Email Notifications</span>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={preferences.emailNotifications}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        emailNotifications: e.target.checked,
                      })
                    }
                  />
                </div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <span>Push Notifications</span>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={preferences.pushNotifications}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        pushNotifications: e.target.checked,
                      })
                    }
                  />
                </div>
                <button
                  className="btn btn-primary rounded-pill px-4 d-flex align-items-center gap-2"
                  onClick={handleSaveNotifications}
                  disabled={savingNotifications}
                >
                  {savingNotifications ? (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                    ></span>
                  ) : (
                    <Save size={16} />
                  )}
                  Save Notifications
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mt-0">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h5 className="fw-semibold mb-4 d-flex align-items-center gap-2">
                  <ShieldCheck size={20} className="text-primary" />
                  Security
                </h5>
                <p className="text-muted small">
                  You are signed in as <strong>{user.email}</strong>.
                </p>
                <button
                  className="btn btn-outline-danger rounded-pill px-4 d-flex align-items-center gap-2"
                  onClick={handleSignOut}
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h5 className="fw-semibold mb-4 d-flex align-items-center gap-2">
                  <Trash2 size={20} className="text-danger" />
                  Danger Zone
                </h5>
                <p className="text-muted small mb-3">
                  Permanently delete your account and all associated data.
                  This action cannot be undone.
                </p>
                <button
                  className="btn btn-outline-danger rounded-pill px-4 d-flex align-items-center gap-2"
                  onClick={handleDeleteAccount}
                >
                  <Trash2 size={16} />
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .settings-header {
          background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
          position: relative;
          overflow: hidden;
        }
        .settings-header::before {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 50%;
          top: -100px;
          right: -100px;
        }
      `}</style>
    </div>
  );
}