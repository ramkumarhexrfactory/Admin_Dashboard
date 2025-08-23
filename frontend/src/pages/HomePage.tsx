import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // ← Added AnimatePresence
import { useTheme } from "../hooks/useTheme";
import { LogoIcon, LogoIconLarge } from "../components/Logo";

export default function HomePage() {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [showIntro, setShowIntro] = useState(true);

  // Handle video end
  const handleVideoEnd = () => {
    setShowIntro(false);
  };

  // Fallback: hide intro after 6 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 6000);

    return () => clearTimeout(timer);
  }, []);

  // 🔹 Intro Video with exit animation
  if (showIntro) {
    return (
      <AnimatePresence>
        <motion.div
          key="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="w-full h-screen flex items-center justify-center bg-black overflow-hidden"
        >
          <video
            autoPlay
            muted
            playsInline
            onEnded={handleVideoEnd}
            className="w-full h-full object-cover"
          >
            <source src="/videos/intro2.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 🔹 Main Homepage (after intro)
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800"
      } flex flex-col items-center justify-center px-4 sm:px-6 font-sans relative overflow-hidden transition-all duration-500`}
    >
      {/* Theme Toggle Button */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={toggleTheme}
          className={`p-3 rounded-full shadow-lg transition-all duration-300 ${
            isDarkMode
              ? "bg-slate-700 hover:bg-slate-600 text-yellow-400"
              : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200"
          }`}
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDarkMode ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zM17.293 11a1 1 0 100-2h-1a1 1 0 100 2h1z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>
      </div>

      {/* Background Patterns */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute inset-0 ${
            isDarkMode
              ? "bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjMDAwMDAwIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiMxMTExMTEiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')] opacity-10"
              : "bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmZmZmIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiNmNWY1ZjUiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')] opacity-30"
          }`}
        ></div>
        <div
          className={`absolute top-1/4 left-1/4 w-96 h-96 ${
            isDarkMode ? "bg-blue-500" : "bg-blue-300"
          } rounded-full blur-3xl ${isDarkMode ? "opacity-5" : "opacity-10"}`}
        ></div>
        <div
          className={`absolute bottom-1/4 right-1/4 w-96 h-96 ${
            isDarkMode ? "bg-indigo-500" : "bg-indigo-300"
          } rounded-full blur-3xl ${isDarkMode ? "opacity-5" : "opacity-10"}`}
        ></div>
      </div>

      {/* Top-left Logo */}
      <div className="absolute top-4 left-4 z-20">
        <div className="relative">
          <LogoIcon className="w-10 h-10 drop-shadow-lg" />
          <div
            className={`absolute inset-0 w-10 h-10 ${
              isDarkMode ? "bg-blue-400" : "bg-blue-500"
            } rounded-full blur-md opacity-20`}
          ></div>
        </div>
      </div>

      {/* Main Content */}
      <motion.div
        className="relative z-10 w-full max-w-2xl"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Logo & Title */}
        <motion.div variants={item} className="flex flex-col items-center mb-12">
          <div className="mb-6 relative">
            <LogoIconLarge className="w-64 md:w-80 drop-shadow-2xl" />
            <div
              className={`absolute inset-0 w-64 md:w-80 h-64 md:h-80 bg-gradient-to-r ${
                isDarkMode ? "from-blue-400 to-indigo-400" : "from-blue-500 to-indigo-500"
              } rounded-full blur-3xl ${isDarkMode ? "opacity-10" : "opacity-15"}`}
            ></div>
          </div>

          <h1
            className={`${
              isDarkMode ? "text-slate-100" : "text-gray-800"
            } text-3xl md:text-5xl font-bold tracking-tight drop-shadow-lg whitespace-nowrap`}
          >
            Internal Administration Portal
          </h1>
        </motion.div>

        {/* Login Card */}
        <motion.div
          variants={item}
          className={`${
            isDarkMode ? "bg-slate-800/80" : "bg-white/80"
          } backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-2xl border ${
            isDarkMode ? "border-slate-600/50" : "border-gray-200/50"
          } relative overflow-hidden`}
        >
          <div
            className={`absolute inset-0 bg-gradient-to-br ${
              isDarkMode ? "from-slate-700/20" : "from-gray-100/20"
            } to-transparent rounded-2xl`}
          ></div>

          <div className="relative z-10 text-center">
            <h2
              className={`text-2xl font-semibold ${
                isDarkMode ? "text-slate-200" : "text-gray-800"
              } mb-3`}
            >
              Administrative Access
            </h2>
            <p
              className={`${
                isDarkMode ? "text-slate-400" : "text-gray-600"
              } text-sm md:text-base mb-6`}
            >
              This system contains confidential company information.
              <br />
              <span className={`${isDarkMode ? "text-slate-500" : "text-gray-500"}`}>
                Authorized access only.
              </span>
            </p>

            <div className="flex justify-center items-center w-full my-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/login")}
                className={`group relative px-6 md:px-10 py-3 md:py-4 ${
                  isDarkMode
                    ? "bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600"
                    : "bg-gradient-to-r from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-500"
                } text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border flex items-center justify-center`}
              >
                <div
                  className={`absolute inset-0 ${
                    isDarkMode ? "from-violet-400 to-violet-500" : "from-violet-300 to-violet-400"
                  } rounded-xl blur-lg opacity-0 group-hover:opacity-20 transition-opacity duration-300`}
                ></div>

                <svg
                  className="w-5 h-5 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                <span>Login</span>
              </motion.button>
            </div>

            <div
              className={`pt-6 mt-6 border-t ${
                isDarkMode ? "border-slate-600/50" : "border-gray-200/50"
              }`}
            >
              <p
                className={`${
                  isDarkMode ? "text-slate-500" : "text-gray-500"
                } text-sm text-center`}
              >
                By accessing this system, you agree to comply with all security policies and data protection requirements.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div variants={item} className="mt-12 text-center">
          <p
            className={`${
              isDarkMode ? "text-slate-500" : "text-gray-500"
            } text-sm font-light`}
          >
            &copy; {new Date().getFullYear()} Internal Administration Portal. Strictly Confidential.
          </p>
          <div className="mt-2 flex justify-center items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span
              className={`${
                isDarkMode ? "text-slate-600" : "text-gray-400"
              } text-xs`}
            >
              System Status: Online
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}