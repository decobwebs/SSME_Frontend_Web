"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileDropdown from "@/components/ProfileDropdown";

export default function ProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAvatarInput, setShowAvatarInput] = useState(false);
  const [tempAvatarUrl, setTempAvatarUrl] = useState("");
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
  });
  const [originalData, setOriginalData] = useState({
    name: "",
    email: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const name = localStorage.getItem("userName");
    const email = localStorage.getItem("userEmail");
    const role = localStorage.getItem("userRole");
    const avatar =
      localStorage.getItem("userAvatar") ||
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAAB6nTYZsoTCPPl4pf96SDrFtBygqKoUVXFU2n4VXfB8nWqE5cxLmE5-UdNiGXlP5NII5BedzcBnGRYyofnBsZSrdmHZrn-Sj1PFBD_H9O44vQ8e1bIMltZuMfmGbOa_M5FzU-REVX61JTw5Sv49GvFoc-gXOuy5ifv_NbBY38jgRNJSyNAhbdccXGDtmM7XGmLJaZGQxBj_KlGqrh0ADHvUms7-32manu2PKVDVifY7x-XhKA2qa7vzS8W5ZBBmWQ9MMjHfgteeaO";

    if (name) setUserName(name);
    if (email) setUserEmail(email);
    if (role) setUserRole(role.toLowerCase());
    setAvatarUrl(avatar);
    setTempAvatarUrl(avatar);

    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/");
      return;
    }

    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfileData({
          name: data.name || "",
          email: data.email || "",
        });
        setOriginalData({
          name: data.name || "",
          email: data.email || "",
        });
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      if (response.ok) {
        const data = await response.json();

        // Update localStorage
        localStorage.setItem("userName", data.name);
        localStorage.setItem("userEmail", data.email);

        setUserName(data.name);
        setUserEmail(data.email);
        setOriginalData({
          name: data.name,
          email: data.email,
        });

        setSuccessMessage("Profile updated successfully!");
        setIsEditing(false);

        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        const error = await response.json();
        setErrorMessage(error.detail || "Failed to update profile");
      }
    } catch (error) {
      setErrorMessage("An error occurred. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setProfileData(originalData);
    setTempAvatarUrl(avatarUrl);
    setShowAvatarInput(false);
    setIsEditing(false);
    setErrorMessage("");
  };

  const handleAvatarUpdate = () => {
    if (tempAvatarUrl.trim()) {
      setAvatarUrl(tempAvatarUrl);
      localStorage.setItem("userAvatar", tempAvatarUrl);
      setShowAvatarInput(false);
      setSuccessMessage("Profile picture updated!");
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select an image file");
      setTimeout(() => setErrorMessage(""), 3000);
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Image size must be less than 2MB");
      setTimeout(() => setErrorMessage(""), 3000);
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setAvatarUrl(base64String);
      localStorage.setItem("userAvatar", base64String);
      setSuccessMessage("Profile picture updated!");
      setTimeout(() => setSuccessMessage(""), 3000);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex">
      {/* Sidebar */}
      <aside className="bg-white dark:bg-[#111a22] w-64 h-full min-h-[700px] flex flex-col justify-between p-4 border-r border-gray-200 dark:border-[#233648]">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-8">
            Staff Portal
          </h1>
          <nav className="space-y-2">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                dashboard
              </span>
              <span className="leading-normal">Dashboard</span>
            </a>
            <a
              href="/attendance"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                schedule
              </span>
              <span className="leading-normal">Attendance</span>
            </a>
            <a
              href="/tasks"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                task_alt
              </span>
              <span className="leading-normal">My Tasks</span>
            </a>
            <a
              href="/reports"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-500 dark:text-[#92adc9] hover:bg-slate-100 dark:hover:bg-[#1a2732]"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                description
              </span>
              <span className="leading-normal">My Reports</span>
            </a>
            <a
              href="/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 dark:bg-[#1a2732] text-primary font-medium"
            >
              <span className="material-symbols-outlined text-2xl leading-normal">
                person
              </span>
              <span className="leading-normal">Profile</span>
            </a>
          </nav>
        </div>
        <ProfileDropdown
          userName={userName}
          userEmail={userEmail}
          userRole={userRole}
          avatarUrl={avatarUrl}
        />
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary-light dark:text-text-primary-dark mb-2">
              My Profile
            </h1>
            <p className="text-text-secondary-light dark:text-text-secondary-dark">
              Manage your personal information
            </p>
          </div>

          {/* Success/Error Messages */}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">
                  check_circle
                </span>
                {successMessage}
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">
                  error
                </span>
                {errorMessage}
              </p>
            </div>
          )}

          {/* Profile Picture Card */}
          <div className="mb-6 bg-white dark:bg-[#233648] rounded-xl border border-gray-200 dark:border-[#324d67] overflow-hidden">
            <div className="p-6">
              <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                Profile Picture
              </h2>
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div
                    className="w-24 h-24 rounded-full bg-center bg-no-repeat bg-cover border-4 border-gray-200 dark:border-[#324d67]"
                    style={{ backgroundImage: `url("${avatarUrl}")` }}
                  ></div>
                </div>
                <div className="flex-1">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors cursor-pointer w-fit">
                      <span className="material-symbols-outlined text-base">
                        upload
                      </span>
                      <span>Upload Picture</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                      Select an image from your device (max 2MB, JPG, PNG, or
                      GIF)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Card */}
          <div className="bg-white dark:bg-[#233648] rounded-xl border border-gray-200 dark:border-[#324d67] overflow-hidden">
            {/* Card Header */}
            <div className="p-6 border-b border-gray-200 dark:border-[#324d67] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                  Personal Information
                </h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  Update your name and email address
                </p>
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">
                    edit
                  </span>
                  <span>Edit</span>
                </button>
              )}
            </div>

            {/* Card Body */}
            <div className="p-6 space-y-6">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData({ ...profileData, name: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark">
                    {profileData.name || "Not set"}
                  </div>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) =>
                      setProfileData({ ...profileData, email: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    placeholder="Enter your email"
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark">
                    {profileData.email || "Not set"}
                  </div>
                )}
              </div>

              {/* Role Field (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Role
                </label>
                <div className="px-4 py-3 bg-gray-50 dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                    {userRole.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                  Your role cannot be changed
                </p>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="flex-1 px-4 py-3 border border-gray-200 dark:border-[#324d67] text-text-primary-light dark:text-text-primary-dark rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex-1 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Additional Info Card */}
          <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">
                info
              </span>
              <div>
                <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-1">
                  Profile Information
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  Your profile information is visible to administrators and may
                  be used for system communications. To change your password,
                  use the "Change Password" option in your profile menu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
