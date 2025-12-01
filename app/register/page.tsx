"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const apiUrl = "/api/auth/register";

      console.log("Attempting registration with:", { email, name });

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          name: name,
          password: password,
        }),
      });

      console.log("Response status:", response.status);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Registration failed with status ${response.status}`
        );
      }

      console.log("Registration successful:", data);

      setSuccess(true);

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err: any) {
      console.error("Registration error:", err);

      let errorMessage = "Registration failed. Please try again.";

      if (err.message === "Failed to fetch") {
        errorMessage =
          "Cannot connect to server. Please check your internet connection or try again later.";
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
              Join Our
              <br />
              Workforce Platform
            </h2>
            <p className="max-w-md text-base font-normal leading-normal text-[#92adc9]">
              Create your account and start managing your work efficiently. Join
              thousands of professionals already using Smart Staff.
            </p>
          </div>
        </div>

        {/* Right Register Form Panel */}
        <div className="flex w-full flex-1 items-center justify-center bg-background-light px-4 py-12 dark:bg-background-dark lg:w-1/2">
          <div className="flex w-full max-w-md flex-col items-center gap-8">
            <div className="flex w-full flex-col gap-3 text-center">
              <p className="text-3xl font-black leading-tight tracking-[-0.033em] text-black dark:text-white">
                Create Account
              </p>
              <p className="text-base font-normal leading-normal text-slate-500 dark:text-[#92adc9]">
                Fill in your details to create a new account.
              </p>
            </div>

            <form
              onSubmit={handleRegister}
              className="flex w-full flex-col gap-4"
            >
              {/* Success Message */}
              {success && (
                <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-3 text-sm text-green-600 dark:text-green-400">
                  Account created successfully! Redirecting to login...
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              {/* Name Field */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black dark:text-white"
                  htmlFor="name"
                >
                  Full Name
                </label>
                <input
                  className="form-input flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-slate-300 bg-white p-3 text-base font-normal leading-normal text-black placeholder:text-slate-400 focus:border-primary focus:outline-0 focus:ring-2 focus:ring-primary/20 dark:border-[#324d67] dark:bg-[#192633] dark:text-white dark:placeholder:text-[#92adc9] dark:focus:border-primary"
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              {/* Email Field */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black dark:text-white"
                  htmlFor="email"
                >
                  Email Address
                </label>
                <input
                  className="form-input flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-slate-300 bg-white p-3 text-base font-normal leading-normal text-black placeholder:text-slate-400 focus:border-primary focus:outline-0 focus:ring-2 focus:ring-primary/20 dark:border-[#324d67] dark:bg-[#192633] dark:text-white dark:placeholder:text-[#92adc9] dark:focus:border-primary"
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    placeholder="Enter your password (min. 8 characters)"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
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
                <p className="text-xs text-slate-500 dark:text-[#92adc9]">
                  Password must be at least 8 characters long
                </p>
              </div>

              {/* Register Button */}
              <div className="flex w-full flex-col gap-4 mt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-12 min-w-[84px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-base font-bold leading-normal tracking-[0.015em] text-white transition-colors duration-200 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="truncate">
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </span>
                </button>
              </div>
            </form>

            {/* Login Link */}
            <p className="text-center text-sm font-normal text-slate-600 dark:text-[#92adc9]">
              Already have an account?{" "}
              <a
                className="font-medium text-primary underline-offset-4 hover:underline"
                href="/"
              >
                Login
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
