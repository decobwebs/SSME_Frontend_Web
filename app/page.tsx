"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Use Next.js API route as proxy to avoid CORS issues
      const apiUrl = "/api/auth/login";

      console.log("Attempting login with:", { email: username });

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: username,
          password: password,
          name: username.split("@")[0], // Extract name from email if needed
        }),
      });

      console.log("Response status:", response.status);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Login failed with status ${response.status}`
        );
      }

      console.log("Login successful, user role:", data.user.role);

      // Store authentication tokens and user data
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      localStorage.setItem("userRole", data.user.role);
      localStorage.setItem("userName", data.user.name);
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("userId", data.user.id.toString());

      // Redirect based on user role
      if (data.user.role.toLowerCase() === "admin") {
        router.push("/admin");
      } else if (data.user.role.toLowerCase() === "staff") {
        router.push("/dashboard");
      } else {
        // Default redirect for other roles
        router.push("/dashboard");
      }
    } catch (err: any) {
      console.error("Login error:", err);

      // Better error messages
      let errorMessage = "Invalid credentials. Please try again.";

      if (err.message === "Failed to fetch") {
        errorMessage =
          "Cannot connect to server. Please check your internet connection or try again later.";
      } else if (err.message.includes("CORS")) {
        errorMessage = "Server configuration error. Please contact support.";
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col dark group/design-root overflow-x-hidden">
      <div className="flex h-full min-h-screen grow flex-row">
        {/* Left Branding Panel */}
        <div className="relative hidden w-1/2 flex-col items-start justify-end bg-[#111a22] p-12 lg:flex">
          <div className="absolute inset-0 z-0">
            <img
              className="h-full w-full object-cover opacity-20"
              alt="Abstract image of a modern office building interior with geometric patterns"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwY-xe9uGqwY8A56tUhP2lGlEkHvdMsBDQTd4eTjD2GJrHtMe8jGCcrn_iB3EK68rpoOqG_5AMXmMiWfP8WPpIthHYsVhu033-6a9KPn9pJvz01qYgWqCo65KdUlbTexQeMToblRC_H03l01W2hUA6XGmqt8aHkwtBJVLK0oEqfadeDh6ceaxgaabTx608IzQh25l9L14RuelJekioauhL7NmGTkcPZnc7WusQUeL9tIYmr0HZ6sw0vFbRAuo2iyo5n494xLwykpQq"
            />
          </div>
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
                <span className="material-symbols-outlined text-3xl text-white">
                  groups
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white">Smart Staff</h1>
            </div>
            <h2 className="text-4xl font-black leading-tight tracking-[-0.033em] text-white">
              Streamlining
              <br />
              Your Workforce
            </h2>
            <p className="max-w-md text-base font-normal leading-normal text-[#92adc9]">
              Manage your team with efficiency and precision. Our platform
              provides the tools you need for success.
            </p>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="flex w-full flex-1 items-center justify-center bg-background-light px-4 py-12 dark:bg-background-dark lg:w-1/2">
          <div className="flex w-full max-w-md flex-col items-center gap-8">
            <div className="flex w-full flex-col gap-3 text-center">
              <p className="text-3xl font-black leading-tight tracking-[-0.033em] text-black dark:text-white">
                Welcome Back
              </p>
              <p className="text-base font-normal leading-normal text-slate-500 dark:text-[#92adc9]">
                Please enter your credentials to access your account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="flex w-full flex-col gap-4">
              {/* Error Message */}
              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              {/* Username Field */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black dark:text-white"
                  htmlFor="username"
                >
                  Username or Email
                </label>
                <input
                  className="form-input flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-slate-300 bg-white p-3 text-base font-normal leading-normal text-black placeholder:text-slate-400 focus:border-primary focus:outline-0 focus:ring-2 focus:ring-primary/20 dark:border-[#324d67] dark:bg-[#192633] dark:text-white dark:placeholder:text-[#92adc9] dark:focus:border-primary"
                  id="username"
                  placeholder="Enter your username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black dark:text-white"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative flex w-full flex-1 items-stretch">
                  <input
                    className="form-input flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-slate-300 bg-white p-3 pr-12 text-base font-normal leading-normal text-black placeholder:text-slate-400 focus:border-primary focus:outline-0 focus:ring-2 focus:ring-primary/20 dark:border-[#324d67] dark:bg-[#192633] dark:text-white dark:placeholder:text-[#92adc9] dark:focus:border-primary"
                    id="password"
                    placeholder="Enter your password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center justify-center px-4 text-slate-400 hover:text-slate-600 dark:text-[#92adc9] dark:hover:text-white"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      visibility
                    </span>
                  </button>
                </div>
              </div>
            </form>

            <div className="flex w-full items-center justify-between">
              {/* Remember me */}
              <div className="flex items-center gap-2">
                <input
                  className="form-checkbox h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/50 dark:border-[#324d67] dark:bg-[#192633] dark:ring-offset-background-dark"
                  id="remember-me"
                  type="checkbox"
                />
                <label
                  className="text-sm font-normal text-slate-600 dark:text-[#92adc9]"
                  htmlFor="remember-me"
                >
                  Remember me
                </label>
              </div>
              <a
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                href="#"
              >
                Forgot Password?
              </a>
            </div>

            {/* Login Button */}
            <div className="flex w-full flex-col gap-4">
              <button
                onClick={handleLogin}
                disabled={isLoading}
                className="flex h-12 min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-base font-bold leading-normal tracking-[0.015em] text-white transition-colors duration-200 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background-dark disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="truncate">
                  {isLoading ? "Logging in..." : "Login"}
                </span>
              </button>

              {/* API Info */}
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3 text-xs text-blue-600 dark:text-blue-400">
                <p className="font-semibold mb-1">
                  Login with your registered email and password
                </p>
                <p className="text-xs opacity-75">
                  Connected to: staff-management-6bei.onrender.com
                </p>
              </div>
            </div>

            {/* Register Link */}
            <p className="text-center text-sm font-normal text-slate-600 dark:text-[#92adc9]">
              Don't have an account?{" "}
              <a
                className="font-medium text-primary underline-offset-4 hover:underline"
                href="/register"
              >
                Register
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
