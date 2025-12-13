"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface ProfileDropdownProps {
  userName?: string;
  userEmail?: string;
  userRole?: string;
  avatarUrl?: string;
}

export default function ProfileDropdown({
  userName = "User",
  userEmail = "",
  userRole = "staff",
  avatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuAAB6nTYZsoTCPPl4pf96SDrFtBygqKoUVXFU2n4VXfB8nWqE5cxLmE5-UdNiGXlP5NII5BedzcBnGRYyofnBsZSrdmHZrn-Sj1PFBD_H9O44vQ8e1bIMltZuMfmGbOa_M5FzU-REVX61JTw5Sv49GvFoc-gXOuy5ifv_NbBY38jgRNJSyNAhbdccXGDtmM7XGmLJaZGQxBj_KlGqrh0ADHvUms7-32manu2PKVDVifY7x-XhKA2qa7vzS8W5ZBBmWQ9MMjHfgteeaO",
}: ProfileDropdownProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSignOut = () => {
    // Clear all localStorage data
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");

    // Redirect to login page
    router.push("/");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    // Validation
    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (passwordData.new_password.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }

    if (passwordData.current_password === passwordData.new_password) {
      setPasswordError("New password must be different from current password");
      return;
    }

    setIsChangingPassword(true);

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setPasswordSuccess("Password changed successfully!");
        setPasswordData({
          current_password: "",
          new_password: "",
          confirm_password: "",
        });
        setTimeout(() => {
          setShowChangePasswordModal(false);
          setPasswordSuccess("");
        }, 2000);
      } else {
        setPasswordError(data.detail || "Failed to change password");
      }
    } catch (error) {
      setPasswordError("An error occurred. Please try again.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const menuItems = [
    {
      icon: "person",
      label: "View Profile",
      onClick: () => {
        router.push("/profile");
        setIsOpen(false);
      },
      show: true,
    },
    {
      icon: "settings",
      label: "Settings",
      onClick: () => {
        router.push("/settings");
        setIsOpen(false);
      },
      show: true,
    },
    {
      icon: "lock",
      label: "Change Password",
      onClick: () => {
        setShowChangePasswordModal(true);
        setIsOpen(false);
      },
      show: true,
    },
    {
      type: "divider" as const,
      show: true,
    },
    {
      icon: "help",
      label: "Help & Support",
      onClick: () => {
        router.push("/help");
        setIsOpen(false);
      },
      show: true,
    },
    {
      type: "divider" as const,
      show: true,
    },
    {
      icon: "logout",
      label: "Sign Out",
      onClick: handleSignOut,
      show: true,
      danger: true,
    },
  ];

  const getRoleBadgeColor = (role: string) => {
    switch (role.toLowerCase()) {
      case "super_admin":
        return "bg-purple-500/20 text-purple-400";
      case "admin":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-green-500/20 text-green-400";
    }
  };

  const formatRole = (role: string) => {
    return role.replace("_", " ").toUpperCase();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center size-10 rounded-full bg-center bg-no-repeat bg-cover border-2 border-transparent hover:border-primary hover:ring-2 hover:ring-primary/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50"
        style={{
          backgroundImage: `url("${avatarUrl}")`,
        }}
        aria-label="Profile menu"
        aria-expanded={isOpen}
      >
        {/* Online indicator */}
        <span className="absolute bottom-0 right-0 block size-3 rounded-full bg-green-500 border-2 border-white dark:border-background-dark"></span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-surface-dark rounded-lg shadow-lg border border-gray-200 dark:border-border-dark overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-200 dark:border-border-dark bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center gap-3">
              <div
                className="size-12 rounded-full bg-center bg-no-repeat bg-cover"
                style={{
                  backgroundImage: `url("${avatarUrl}")`,
                }}
              ></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                  {userName}
                </p>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark truncate">
                  {userEmail}
                </p>
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full mt-1 ${getRoleBadgeColor(
                    userRole
                  )}`}
                >
                  {formatRole(userRole)}
                </span>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {menuItems
              .filter((item) => item.show)
              .map((item, index) => {
                if (item.type === "divider") {
                  return (
                    <div
                      key={`divider-${index}`}
                      className="my-2 border-t border-gray-200 dark:border-border-dark"
                    ></div>
                  );
                }

                return (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                      item.danger
                        ? "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                        : "text-text-primary-light dark:text-text-primary-dark hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-base"
                      style={{ fontVariationSettings: "'FILL' 0" }}
                    >
                      {item.icon}
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white dark:bg-surface-dark rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-border-dark">
              <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Change Password
              </h2>
              <button
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setPasswordData({
                    current_password: "",
                    new_password: "",
                    confirm_password: "",
                  });
                  setPasswordError("");
                  setPasswordSuccess("");
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {passwordError && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {passwordError}
                  </p>
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {passwordSuccess}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordData.current_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      current_password: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordData.new_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      new_password: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordData.confirm_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirm_password: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-white dark:bg-[#111a22] border border-gray-200 dark:border-[#324d67] rounded-lg text-text-primary-light dark:text-text-primary-dark text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Confirm new password"
                />
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowChangePasswordModal(false);
                    setPasswordData({
                      current_password: "",
                      new_password: "",
                      confirm_password: "",
                    });
                    setPasswordError("");
                    setPasswordSuccess("");
                  }}
                  className="flex-1 px-4 py-2 border border-gray-200 dark:border-border-dark text-text-primary-light dark:text-text-primary-dark rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isChangingPassword ? "Changing..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
