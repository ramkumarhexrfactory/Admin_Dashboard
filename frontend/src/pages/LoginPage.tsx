import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../hooks/useTheme';
import { TopLeftLogo } from '../components/TopLeftLogo';
import { LogoIcon } from '../components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginFormData {
  username: string;
  password: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedX: number;
  speedY: number;
}

// Extracted particle update function to reduce nesting
const updateParticlePosition = (particle: Particle): Particle => ({
  ...particle,
  x: (particle.x + particle.speedX + 100) % 100,
  y: (particle.y + particle.speedY + 100) % 100
});

// Extracted components outside to reduce nesting
const ThemeToggle: React.FC<{ isDarkMode: boolean; toggleTheme: () => void }> = ({ 
  isDarkMode, toggleTheme 
}) => (
  <motion.div 
    className="absolute top-4 right-4 z-20"
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
  >
    <button
      onClick={toggleTheme}
      id="toggleTheme" 
      className={`p-3 rounded-full shadow-lg transition-all duration-300 ${
        isDarkMode
          ? 'bg-slate-700 hover:bg-slate-600 text-yellow-400'
          : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
      }`}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDarkMode ? (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zM17.293 11a1 1 0 100-2h-1a1 1 0 100 2h1z"
          />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      )}
    </button>
  </motion.div>
);

const LogoSection: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <motion.div 
    className="flex flex-col items-center mb-10 z-10"
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, ease: "easeOut" }}
  >
    <div className="relative mb-6">
      <motion.div
        whileHover={{ scale: 1.05, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
      >
        <LogoIcon className="w-16 h-16 drop-shadow-2xl" />
      </motion.div>
      <div
        className={`absolute inset-0 w-16 h-16 ${
          isDarkMode ? 'bg-violet-400' : 'bg-violet-500'
        } rounded-full blur-md opacity-20`}
      ></div>
    </div>
    <motion.h1 
      className="text-3xl md:text-4xl font-bold mb-2 tracking-in-expand"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.8 }}
    >
      Welcome Back!
    </motion.h1>
    <motion.p 
      className="text-center max-w-sm text-base md:text-lg opacity-80"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.8 }}
    >
      Ready to access your resources? Feel free to explore our portal.
    </motion.p>
  </motion.div>
);

interface InputFieldProps {
  type: string;
  name: string;
  placeholder: string;
  id: string;
  value: string;
  icon: React.ReactNode;
  isDarkMode: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputField: React.FC<InputFieldProps> = ({ 
  type, name, placeholder, id, value, icon, isDarkMode, onChange 
}) => (
  <motion.div 
    className="relative"
    whileHover={{ scale: 1.01 }}
  >
    <div className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
      isDarkMode ? 'text-slate-400' : 'text-gray-400'
    }`}>
      {icon}
    </div>
    <motion.input
      type={type}
      name={name}
      placeholder={placeholder}
      id={id}
      value={value}
      onChange={onChange}
      className={`w-full pl-10 pr-4 py-3 ${
        isDarkMode
          ? 'bg-slate-700/50 border-slate-600 text-slate-200 placeholder-slate-400'
          : 'bg-gray-50/50 border-gray-300 text-gray-800 placeholder-gray-400'
      } border rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-200`}
      required
      whileFocus={{ 
        scale: 1.02,
        boxShadow: isDarkMode 
          ? '0 0 0 2px rgba(124, 58, 237, 0.5)' 
          : '0 0 0 2px rgba(139, 92, 246, 0.5)'
      }}
    />
  </motion.div>
);

interface LoginButtonProps {
  loading: boolean;
  isDarkMode: boolean;
}

const LoginButton: React.FC<LoginButtonProps> = ({ loading, isDarkMode }) => (
  <motion.button
    type="submit"
    id="submit-Login"
    disabled={loading}
    className={`group relative w-full px-6 py-3 ${
      isDarkMode
        ? 'bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600'
        : 'bg-gradient-to-r from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-500'
    } text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center`}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div
      className={`absolute inset-0 ${
        isDarkMode ? 'from-violet-400 to-violet-500' : 'from-violet-300 to-violet-400'
      } rounded-lg blur-lg opacity-0 group-hover:opacity-20 transition-opacity duration-300`}
    ></div>
    {loading ? (
      <motion.div 
        className="flex items-center space-x-2"
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <span>Authenticating...</span>
      </motion.div>
    ) : (
      <div className="flex items-center space-x-2">
        <motion.svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          animate={{
            x: [0, 5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
          />
        </motion.svg>
        <span>Access Portal</span>
      </div>
    )}
  </motion.button>
);

interface DevelopmentNoticeProps {
  showDevNotice: boolean;
  isDarkMode: boolean;
  toggleDevNotice: () => void;
}

const DevelopmentNotice: React.FC<DevelopmentNoticeProps> = ({ 
  showDevNotice, isDarkMode, toggleDevNotice 
}) => (
  <AnimatePresence>
    {showDevNotice && (
      <motion.div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={toggleDevNotice}
      >
        <motion.div 
          className={`${
            isDarkMode ? 'bg-slate-800' : 'bg-white'
          } rounded-xl p-6 max-w-md w-full shadow-2xl`}
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className={`text-lg font-bold mb-4 ${
            isDarkMode ? 'text-slate-100' : 'text-gray-800'
          }`}>
            Forgot Password Feature
          </h3>
          <p className={`mb-4 ${
            isDarkMode ? 'text-slate-300' : 'text-gray-600'
          }`}>
            This feature is planned for a future update. For now, please contact Our Manager or DevOps/QA team for credential assistance.
          </p>
          <div className={`p-3 rounded-lg ${
            isDarkMode ? 'bg-slate-700 text-slate-200' : 'bg-gray-100 text-gray-700'
          } mb-4`}>
            <p className="text-sm font-medium">Contact:</p>
            <p className="text-sm">marikannan@hexrfactory.com</p>
          </div>
          <button
            onClick={toggleDevNotice}
            className={`w-full py-2 rounded-lg font-medium ${
              isDarkMode 
                ? 'bg-violet-600 hover:bg-violet-700 text-white' 
                : 'bg-violet-500 hover:bg-violet-600 text-white'
            } transition-colors`}
          >
            Understood
          </button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const Footer: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <motion.div 
    className="mt-10 text-center z-10"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.8, duration: 0.8 }}
  >
    <p className={`${isDarkMode ? 'text-slate-500' : 'text-gray-500'} text-sm`}>
      Secure access to your administrative resources
    </p>
    <div className="mt-2 flex justify-center items-center space-x-2">
      <motion.div 
        className="w-2 h-2 bg-green-500 rounded-full"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <span
        className={`${
          isDarkMode ? 'text-slate-600' : 'text-gray-400'
        } text-xs`}
      >
        System Online & Secure
      </span>
    </div>
  </motion.div>
);

// Extracted particle generation function
const generateParticles = (isDarkMode: boolean): Particle[] => {
  const particleCount = isDarkMode ? 20 : 15;
  return Array.from({ length: particleCount }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    opacity: Math.random() * 0.4 + 0.1,
    speedX: (Math.random() - 0.5) * 0.2,
    speedY: (Math.random() - 0.5) * 0.2
  }));
};

// Fixed particle animation logic with reduced nesting
const useParticles = (isDarkMode: boolean) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const newParticles = generateParticles(isDarkMode);
    setParticles(newParticles);

    const interval = setInterval(() => {
      setParticles(currentParticles => 
        currentParticles.map(updateParticlePosition)
      );
    }, 50);

    return () => clearInterval(interval);
  }, [isDarkMode]);

  return particles;
};

// Extracted login handler
const useLoginHandler = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleLogin = async (form: LoginFormData) => {
    setLoading(true);
    setError('');

    if (!form.username.trim() || !form.password.trim()) {
      setError('Both fields are required.');
      setLoading(false);
      return false;
    }

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      const res = await axios.post(`${backendUrl}/api/auth/login`, form);
      localStorage.setItem('token', res.data.token);
      setTimeout(() => {
        navigate(res.data.role === 'admin' ? '/admin' : '/dashboard');
      }, 500);
      return true;
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Invalid credentials. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, handleLogin, setError };
};

// Extracted animated background elements
const AnimatedBackground: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <>
    <motion.div 
      className={`absolute -left-40 -top-40 w-80 h-80 rounded-full blur-3xl opacity-20 ${
        isDarkMode ? 'bg-violet-600' : 'bg-violet-400'
      }`}
      animate={{
        x: [0, 50, 0],
        y: [0, 30, 0],
      }}
      transition={{
        duration: 15,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
      }}
    />
    <motion.div 
      className={`absolute -right-40 -bottom-40 w-80 h-80 rounded-full blur-3xl opacity-20 ${
        isDarkMode ? 'bg-violet-600' : 'bg-violet-400'
      }`}
      animate={{
        x: [0, -50, 0],
        y: [0, -30, 0],
      }}
      transition={{
        duration: 15,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
      }}
    />
  </>
);

// Extracted form submission handler
const useFormHandler = (handleLogin: (form: LoginFormData) => Promise<boolean>) => {
  const [form, setForm] = useState<LoginFormData>({ username: '', password: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleLogin(form);
  };

  return { form, handleChange, handleSubmit };
};

const LoginPage: React.FC = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [showDevNotice, setShowDevNotice] = useState<boolean>(false);
  const formRef = useRef<HTMLFormElement>(null);
  
  const particles = useParticles(isDarkMode);
  const { loading, error, handleLogin } = useLoginHandler();
  const { form, handleChange, handleSubmit } = useFormHandler(handleLogin);

  const toggleDevNotice = () => {
    setShowDevNotice(!showDevNotice);
  };

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100'
          : 'bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800'
      } flex flex-col items-center justify-center px-4 sm:px-6 font-sans relative overflow-hidden transition-all duration-500`}
    >
      {/* Floating Particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full ${
            isDarkMode ? 'bg-violet-400/30' : 'bg-violet-500/20'
          }`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
          }}
          animate={{
            x: [0, particle.speedX * 100],
            y: [0, particle.speedY * 100],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />
      ))}

      {/* Animated Background Elements */}
      <AnimatedBackground isDarkMode={isDarkMode} />

      {/* Top Left Logo */}
      <TopLeftLogo />

      {/* Mode Toggle Button */}
      <ThemeToggle isDarkMode={isDarkMode} toggleTheme={toggleTheme} />

      {/* Logo + Title */}
      <LogoSection isDarkMode={isDarkMode} />

      {/* Login Form */}
      <motion.form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`${
          isDarkMode
            ? 'bg-slate-800/80 border-slate-600/50'
            : 'bg-white/80 border-gray-200/50'
        } backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-2xl border w-full max-w-lg mx-auto relative z-10`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.5, ease: "easeOut" }}
      >
        <div
          className={`absolute inset-0 ${
            isDarkMode ? 'from-slate-700/20' : 'from-gray-100/20'
          } to-transparent bg-gradient-to-br rounded-2xl`}
        ></div>
        
        {/* Glowing border effect */}
        <motion.div 
          className={`absolute -inset-0.5 rounded-2xl ${
            isDarkMode ? 'bg-gradient-to-r from-violet-600 to-violet-800' : 'bg-gradient-to-r from-violet-400 to-violet-600'
          } opacity-0 group-hover:opacity-70 blur-md transition duration-1000`}
          animate={{
            opacity: [0, 0.3, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        
        <div className="space-y-6 relative z-10">
          <motion.h2
            className={`text-xl font-semibold ${
              isDarkMode ? 'text-slate-200' : 'text-gray-800'
            } text-center mb-4`}
            whileHover={{ scale: 1.02 }}
          >
            Login
          </motion.h2>
          
          <AnimatePresence>
            {error && (
              <motion.div 
                className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg text-sm text-center"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="space-y-4">
            {/* Username Input */}
            <InputField
              type="text"
              name="username"
              placeholder="Username"
              id="Username-Login"
              value={form.username}
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              }
              isDarkMode={isDarkMode}
              onChange={handleChange}
            />

            {/* Password Input */}
            <InputField
              type="password"
              name="password"
              placeholder="Password"
              id="Password-Login"
              value={form.password}
              icon={
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                  />
                </svg>
              }
              isDarkMode={isDarkMode}
              onChange={handleChange}
            />

            {/* Forgot Password Link */}
            <motion.div 
              className="flex justify-end"
              whileHover={{ x: 2 }}
            >
              <button
                type="button"
                onClick={toggleDevNotice} 
                className={`text-sm ${
                  isDarkMode ? 'text-violet-400 hover:text-violet-300' : 'text-violet-600 hover:text-violet-700'
                } font-medium transition-colors duration-200`}
              >
                Forgot password?
              </button>
            </motion.div>
          </div>

          {/* Login Button */}
          <LoginButton loading={loading} isDarkMode={isDarkMode} />
        </div>
      </motion.form>

      {/* Development Notice */}
      <DevelopmentNotice 
        showDevNotice={showDevNotice} 
        isDarkMode={isDarkMode} 
        toggleDevNotice={toggleDevNotice} 
      />

      {/* Footer */}
      <Footer isDarkMode={isDarkMode} />
    </div>
  );
};

export default LoginPage;