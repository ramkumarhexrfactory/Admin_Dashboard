import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { logoMap } from '../utils/logoMap';

// Components
import DashboardHeader from '../components/DashboardHeader';
import ApplicationCard from '../components/cards/ApplicationCard';
import DevOpsToolCard from '../components/cards/DevOpsToolCard';
import ExternalSiteCard from '../components/cards/ExternalSiteCard';
import LoadingScreen from '../components/LoadingScreen1/LoadingScreen';

// Modal Header Component

const ModalHeader: React.FC<{
  isDarkMode: boolean;
  user: User | null;
  onClose: () => void;
}> = ({ isDarkMode, user, onClose }) => (
  <>
    <div className="absolute -top-3 -right-3">
      <button
        onClick={onClose}
        className="group relative w-10 h-10 rounded-full backdrop-blur-lg border border-purple-400/50 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:rotate-90 overflow-hidden"
        style={{
          background: isDarkMode
            ? 'linear-gradient(135deg, rgba(147, 51, 234, 0.2), rgba(139, 92, 246, 0.3))'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(243, 244, 246, 0.8))',
        }}
      >
        <div className="absolute inset-0 border-2 border-transparent border-t-purple-400/70 rounded-full animate-spin group-hover:animate-ping"></div>
        <svg
          className={`w-5 h-5 transition-all duration-300 ${
            isDarkMode ? 'text-purple-300' : 'text-purple-600'
          } group-hover:text-white`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-violet-500 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
      </button>
    </div>

    <div className="text-center mb-8">
      <div className="relative inline-block mb-4">
        <div
          className={`w-16 h-16 border-2 ${
            isDarkMode ? 'border-purple-400' : 'border-purple-500'
          } rounded-full flex items-center justify-center relative overflow-hidden`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-indigo-400/20 to-violet-400/20 animate-spin"></div>
          <svg
            className={`w-8 h-8 ${
              isDarkMode ? 'text-purple-400' : 'text-purple-600'
            } relative z-10`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
            />
          </svg>
        </div>
      </div>
      <h2
        className={`text-2xl font-bold mb-2 text-transparent bg-clip-text ${
          isDarkMode
            ? 'bg-gradient-to-r from-purple-400 via-indigo-400 to-violet-400'
            : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600'
        }`}
      >
        NEURAL FEEDBACK
      </h2>
      <p className={`text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        USER: {(user?.username ?? "").toUpperCase()} | STATUS: CONNECTED
      </p>
    </div>
  </>
);

// Modal Input Section Component
const ModalInputSection: React.FC<{
  feedback: string;
  setFeedback: (value: string) => void;
  isDarkMode: boolean;
}> = ({ feedback, setFeedback, isDarkMode }) => (
  <div className="mb-6">
    <div className="relative">
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        rows={4}
        placeholder="TRANSMIT YOUR THOUGHTS..."
        className={`w-full p-4 rounded-2xl resize-none font-mono text-sm focus:outline-none focus:ring-2 ${
          isDarkMode
            ? 'bg-black/40 border border-purple-400/50 text-purple-100 placeholder-purple-400/70 focus:border-purple-400 focus:ring-purple-400/20'
            : 'bg-purple-50/50 border border-purple-300/50 text-purple-900 placeholder-purple-500/70 focus:border-purple-500 focus:ring-purple-500/20'
        }`}
      />
      <div
        className={`absolute bottom-2 right-2 text-xs font-mono ${
          isDarkMode ? 'text-purple-400/70' : 'text-purple-500/70'
        }`}
      >
        {feedback.length} CHARS
      </div>
    </div>
  </div>
);

// Modal Actions Component
const ModalActions: React.FC<{
  feedback: string;
  setFeedback: (value: string) => void;
  setFeedbackModal: (value: boolean) => void;
  submitting: boolean;
  submitFeedback: () => void;
  isDarkMode: boolean;
}> = ({ feedback, setFeedback, setFeedbackModal, submitting, submitFeedback, isDarkMode }) => (
  <div className="flex justify-between items-center">
    <button
      onClick={() => {
        if (window.confirm('⚠️ Abort transmission? Your feedback will be lost.')) {
          setFeedback('');
          setFeedbackModal(false);
        }
      }}
      className={`px-6 py-2 rounded-xl font-mono text-sm transform active:scale-95 transition-all ${
        isDarkMode
          ? 'border border-red-400/50 text-red-400 hover:bg-red-500/20 hover:border-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
          : 'border border-red-300 text-red-600 hover:bg-red-100 hover:border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
      }`}
    >
      ABORT
    </button>

    <button
      onClick={submitFeedback}
      disabled={submitting || !feedback.trim()}
      className="group relative px-8 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden transform hover:scale-105"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-indigo-500 to-violet-500 transition-all duration-300 group-hover:from-purple-400 group-hover:via-indigo-400 group-hover:to-violet-400"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
      <div className="absolute inset-0 border-2 border-white/20 rounded-xl group-hover:border-white/40 transition-colors duration-300"></div>
      <span className="relative z-10 flex items-center space-x-2 text-white">
        {submitting ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>TRANSMITTING...</span>
          </>
        ) : (
          <>
            <span>TRANSMIT</span>
            <svg
              className="w-4 h-4 transition-all duration-300 group-hover:translate-x-1 group-hover:scale-110"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </>
        )}
      </span>
    </button>
  </div>
);

// Modal Footer Component
const ModalFooter: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div
    className={`mt-4 text-center text-xs font-mono ${
      isDarkMode ? 'text-purple-400/60' : 'text-purple-500/60'
    }`}
  >
    <div className="flex justify-center items-center space-x-2">
      <div
        className={`w-2 h-2 rounded-full ${
          isDarkMode ? 'bg-purple-400' : 'bg-purple-500'
        } animate-pulse`}
      ></div>
      <span>SECURE TRANSMISSION PROTOCOL ACTIVE</span>
    </div>
  </div>
);

// Feedback Modal Component (simplified)
const FeedbackModal: React.FC<{
  feedbackModal: boolean;
  setFeedbackModal: (value: boolean) => void;
  feedback: string;
  setFeedback: (value: string) => void;
  submitting: boolean;
  submitFeedback: () => void;
  isDarkMode: boolean;
  user: User | null;
}> = ({ feedbackModal, setFeedbackModal, feedback, setFeedback, submitting, submitFeedback, isDarkMode, user }) => {
  if (!feedbackModal) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="relative w-full max-w-md mx-4">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-indigo-500/20 to-violet-500/20 rounded-3xl blur-xl animate-pulse"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-violet-500/10 rounded-3xl blur-2xl animate-ping"></div>

        <div
          className={`relative ${
            isDarkMode ? 'bg-gray-900/90 border-purple-400/30' : 'bg-white/95 border-purple-300/40'
          } backdrop-blur-xl rounded-3xl p-8 border shadow-2xl`}
          style={{
            boxShadow: isDarkMode
              ? '0 0 50px rgba(147, 51, 234, 0.3), inset 0 0 50px rgba(139, 92, 246, 0.1)'
              : '0 0 30px rgba(147, 51, 234, 0.2), inset 0 0 30px rgba(139, 92, 246, 0.05)',
          }}
        >
          <div
            className={`absolute inset-0 ${
              isDarkMode
                ? 'bg-gradient-to-b from-transparent via-purple-400/5 to-transparent'
                : 'bg-gradient-to-b from-transparent via-purple-300/3 to-transparent'
            } animate-pulse rounded-3xl`}
          ></div>

          <ModalHeader 
            isDarkMode={isDarkMode} 
            user={user} 
            onClose={() => setFeedbackModal(false)} 
          />
          
          <ModalInputSection 
            feedback={feedback} 
            setFeedback={setFeedback} 
            isDarkMode={isDarkMode} 
          />
          
          <ModalActions
            feedback={feedback}
            setFeedback={setFeedback}
            setFeedbackModal={setFeedbackModal}
            submitting={submitting}
            submitFeedback={submitFeedback}
            isDarkMode={isDarkMode}
          />

          <ModalFooter isDarkMode={isDarkMode} />
        </div>
      </div>
    </div>
  );
};

// Types
type AppStatus = 'Demo' | 'Live' | 'Shared' | 'Public' | 'IoT' | 'IIoT';

interface Resource {
  _id: string;
  name: string;
  description: string;
  status?: string;
  frontendUrl?: string;
  backendUrl?: string;
  socketUrl?: string;
  databaseUrl?: string;
  toolUrl?: string;
  siteUrl?: string;
  logoKey?: string;
}

interface User {
  username: string;
  role: string;
}

const isValidStatus = (status: string | undefined): status is AppStatus => {
  const validStatuses: AppStatus[] = ['Demo', 'Live', 'Shared', 'Public', 'IoT', 'IIoT'];
  return validStatuses.includes(status as AppStatus);
};

const backendUrl = import.meta.env.VITE_BACKEND_URL;

// Header Component
const DashboardNavHeader: React.FC<{
  isDarkMode: boolean;
  headerRef: React.RefObject<HTMLElement>;
  navigate: (path: string) => void;
  toggleTheme: () => void;
}> = ({ isDarkMode, headerRef, navigate, toggleTheme }) => (
  <header
    id="header"
    ref={headerRef}
    className={`fixed top-0 left-0 w-full z-40 px-6 md:px-12 flex flex-col shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
    style={{ height: 'auto' }}
  >
    <div className="flex justify-between items-center py-4">
      <button onClick={() => navigate('/')} className="focus:outline-none">
        <div className="flex items-center">
          <img src={logoMap.aalai2} alt="Logo" className="w-20 h-6 mr-2" />
          <h2 className="text-xl font-bold">Resource Dashboard</h2>
        </div>
      </button>

      <div className="flex items-center space-x-4">
        <button
          onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }}
          className={`group relative px-6 py-2.5 rounded-full border-2 transition-all duration-300 overflow-hidden shadow-lg hover:shadow-xl transform hover:scale-105 ${
            isDarkMode ? 'border-purple-400 text-purple-400 hover:text-white' : 'border-purple-500 text-purple-600 hover:text-white'
          }`}
        >
          <span className="relative z-10 flex items-center space-x-2 font-medium">
            <svg
              className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180 group-hover:scale-110"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Sign Out</span>
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-700 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-600 ease-out"></div>
        </button>
        <button onClick={toggleTheme} className="p-2 rounded-full">
          {isDarkMode ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  </header>
);

// Scroll Progress Bar Component
const ScrollProgressBar: React.FC<{
  scrollProgress: number;
  headerRef: React.RefObject<HTMLElement>;
  isDarkMode: boolean;
}> = ({ scrollProgress, headerRef, isDarkMode }) => (
  <div
    className="fixed left-0 w-full h-1 z-30"
    style={{ top: headerRef.current?.offsetHeight || 0 }}
  >
    <div
      className="h-full transition-all duration-100"
      style={{
        width: `${scrollProgress}%`,
        background: isDarkMode
          ? "linear-gradient(to right, #7c3aed, #a78bfa)"
          : "linear-gradient(to right, #ec4899, #f59e0b)",
      }}
    />
  </div>
);

// Applications Section Component
const ApplicationsSection: React.FC<{
  applications: Resource[];
  isDarkMode: boolean;
}> = ({ applications, isDarkMode }) => (
  <section className="mb-16 animate-fadeIn">
    <h3 className="text-2xl font-semibold mb-6 flex items-center">
      <img src={logoMap.externalDefault} alt="App Icon" className="w-16 h-16 mr-2" />
      {' '}Applications
    </h3>
    {applications.length === 0 ? (
      <p className="text-gray-500 italic">No applications available.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {applications.map((app, index) => {
          const status: AppStatus = isValidStatus(app.status) ? app.status : 'Demo';
          return (
            <ApplicationCard
              key={`${app._id}-${isDarkMode}`}
              name={app.name}
              description={app.description}
              status={status}
              frontendUrl={app.frontendUrl}
              backendUrl={app.backendUrl}
              socketUrl={app.socketUrl}
              databaseUrl={app.databaseUrl}
              logoKey={app.logoKey || 'default'}
              index={index}
            />
          );
        })}
      </div>
    )}
  </section>
);

// DevOps Tools Section Component
const DevOpsSection: React.FC<{
  devOpsTools: Resource[];
  isDarkMode: boolean;
}> = ({ devOpsTools, isDarkMode }) => (
  <section className="mb-16 animate-fadeIn">
    <h3 className="text-2xl font-semibold mb-6 flex items-center">
      <img src={logoMap.default} alt="DevOps Icon" className="w-16 h-16 mr-2" />
      {' '}DevOps Tools
    </h3>
    {devOpsTools.length === 0 ? (
      <p className="text-gray-500 italic">No DevOps tools available.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {devOpsTools.map((tool, index) => (
          <DevOpsToolCard
            key={`${tool._id}-${isDarkMode}`}
            name={tool.name}
            description={tool.description}
            toolUrl={tool.toolUrl || '#'}
            logoKey={tool.logoKey || 'devopsDefault'}
            index={index}
          />
        ))}
      </div>
    )}
  </section>
);

// External Sites Section Component
const ExternalSitesSection: React.FC<{
  externalSites: Resource[];
  isDarkMode: boolean;
}> = ({ externalSites, isDarkMode }) => (
  <section className="mb-16 animate-fadeIn">
    <h3 className="text-2xl font-semibold mb-6 flex items-center">
      <img src={logoMap.devopsDefault} alt="External Icon" className="w-12 h-12 mr-2" />
      {' '}External Sites
    </h3>
    {externalSites.length === 0 ? (
      <p className="text-gray-500 italic">No external sites available.</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {externalSites.map((site, index) => (
          <ExternalSiteCard
            key={`${site._id}-${isDarkMode}`}
            name={site.name}
            description={site.description}
            siteUrl={site.siteUrl || '#'}
            logoKey={site.logoKey || 'externalDefault'}
            index={index}
          />
        ))}
      </div>
    )}
  </section>
);

// Footer Brand Section Component
const FooterBrand: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div className="footer-brand">
    <div className="company-logo flex items-center mb-4">
      <img src={logoMap.aalai} alt="AALAI Logo" className="w-14 h-14 mr-3" />
      <div>
        <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">AALAI</h3>
        <span className={`block text-sm font-light ${isDarkMode ? 'text-gray-200' : 'text-gray-600'}`}>
          IMMERSIVE TECH
        </span>
      </div>
    </div>
    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} leading-relaxed max-w-xs`}>
      Innovative solutions for the future of immersive products and digital twins.
    </p>
  </div>
);

// Footer Management Section Component
const FooterManagement: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div>
    <h4 className="text-sm font-semibold uppercase tracking-wide text-purple-600 mb-3">Managed by</h4>
    <div className="space-y-1">
      <p className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>Marikannan Sankarraj</p>
      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Managing Director</p>
      <a
        href="mailto:marikannan@hexrfactory.com"
        className="text-sm text-blue-400 hover:text-blue-300 transition-colors block mt-1"
      >
        marikannan@hexrfactory.com
      </a>
    </div>
    <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} mt-4`}>
      For any questions, please use the{' '}
      <strong className={`${isDarkMode ? 'text-gray-200' : 'text-gray-800'} whitespace-nowrap`}>
        Share Your Thoughts
      </strong>{' '}
      button above.
    </p>
  </div>
);

// Footer Social Links Component
const FooterSocialLinks: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div className="flex space-x-4">
    <a
      href="https://x.com/hexrfactory "
      target="_blank"
      rel="noopener noreferrer"
      className={`w-9 h-9 rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} flex items-center justify-center hover:bg-purple-600 transition-all duration-200 transform hover:scale-105`}
      aria-label="Follow on X"
    >
      <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'}`}>𝕏</span>
    </a>
    <a
      href="https://www.linkedin.com/company/hexrfactory/ "
      target="_blank"
      rel="noopener noreferrer"
      className={`w-9 h-9 rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} flex items-center justify-center hover:bg-purple-600 transition-all duration-200 transform hover:scale-105`}
      aria-label="Follow on LinkedIn"
    >
      <svg className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-gray-800'}`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    </a>
    <a
      href="https://www.facebook.com/hexrfactory/ "
      target="_blank"
      rel="noopener noreferrer"
      className={`w-9 h-9 rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} flex items-center justify-center hover:bg-purple-600 transition-all duration-200 transform hover:scale-105`}
      aria-label="Like on Facebook"
    >
      <svg className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-gray-800'}`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    </a>
  </div>
);

// Footer Info Section Component
const FooterInfo: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div className="footer-info">
    <div className="space-y-5">
      <div>
        <p className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          AALAI IMMERSIVE TECH PRIVATE LIMITED
        </p>
        <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'} mt-2`}>&copy; 2025 • All rights reserved</p>
      </div>
      <FooterSocialLinks isDarkMode={isDarkMode} />
    </div>
  </div>
);

// Footer Component (simplified)
const DashboardFooter: React.FC<{
  isDarkMode: boolean;
  setFeedbackModal: (value: boolean) => void;
}> = ({ isDarkMode, setFeedbackModal }) => (
  <footer
    className={`relative w-full py-16 ${
      isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
    } border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}
  >
    <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-30 mb-6"></div>

    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
      <button
        onClick={() => setFeedbackModal(true)}
        className="px-6 py-3 rounded-full bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-gray-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 font-medium border border-purple-200 dark:border-purple-800 group"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75 group-hover:opacity-100"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
        </span>
        <span>Share Your Thoughts</span>
      </button>
    </div>

    <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-10 relative">
      <FooterBrand isDarkMode={isDarkMode} />
      <FooterManagement isDarkMode={isDarkMode} />
      <FooterInfo isDarkMode={isDarkMode} />
    </div>

    <div className="w-full h-px mt-10 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-30"></div>
  </footer>
);

// Custom Hooks for resource fetching and scroll handling
const useResourceFetching = () => {
  const [applications, setApplications] = useState<Resource[]>([]);
  const [devOpsTools, setDevOpsTools] = useState<Resource[]>([]);
  const [externalSites, setExternalSites] = useState<Resource[]>([]);

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [appRes, toolRes, siteRes] = await Promise.all([
        axios.get<Resource[]>(`${backendUrl}/api/resources/application`, { headers }),
        axios.get<Resource[]>(`${backendUrl}/api/resources/tool`, { headers }),
        axios.get<Resource[]>(`${backendUrl}/api/resources/external`, { headers }),
      ]);

      setApplications(appRes.data);
      setDevOpsTools(toolRes.data);
      setExternalSites(siteRes.data);
    } catch (err) {
      console.error('❌ Failed to fetch dynamic resources:', err);
    }
  };

  return { applications, devOpsTools, externalSites, fetchResources };
};

const useScrollProgress = (headerRef: React.RefObject<HTMLElement>) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(64);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const update = () => setHeaderHeight(Math.ceil(el.offsetHeight));
    update();

    const ro = new ResizeObserver(() => update());
    ro.observe(el);

    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [headerRef]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const winHeight = window.innerHeight || document.documentElement.clientHeight;

      if (winHeight >= docHeight) {
        setScrollProgress(0);
        return;
      }

      const scrolled = (scrollTop / (docHeight - winHeight)) * 100;
      setScrollProgress(Math.max(0, Math.min(100, scrolled)));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return { scrollProgress, headerHeight };
};

const useFeedbackModal = () => {
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitFeedback = async () => {
    if (!feedback.trim()) {
      alert('Please enter your feedback.');
      return;
    }
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      await axios.post(
        `${backendUrl}/api/feedback`,
        { message: feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Thank you for your feedback');
      setFeedback('');
      setFeedbackModal(false);
    } catch (err) {
      console.error('❌ Feedback submission failed:', err);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    feedbackModal,
    setFeedbackModal,
    feedback,
    setFeedback,
    submitting,
    submitFeedback,
  };
};

const useUserData = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const fetchUser = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/admin/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    fetchUser();
  }, []);

  return user;
};

// Main Component (now much simpler)
const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const headerRef = useRef<HTMLElement | null>(null);

  // Custom hooks
  const { applications, devOpsTools, externalSites, fetchResources } = useResourceFetching();
  const { scrollProgress, headerHeight } = useScrollProgress(headerRef);
  const feedbackProps = useFeedbackModal();
  const user = useUserData();

  const handleLoadComplete = () => {
    setTimeout(() => setIsLoading(false), 500);
  };

  useEffect(() => {
    fetchResources();
  }, []);

  if (isLoading) {
    return <LoadingScreen onComplete={handleLoadComplete} />;
  }

  return (
    <div
      className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'} transition-colors duration-300`}
    >
      <DashboardNavHeader
        isDarkMode={isDarkMode}
        headerRef={headerRef}
        navigate={navigate}
        toggleTheme={toggleTheme}
      />

      <ScrollProgressBar
        scrollProgress={scrollProgress}
        headerRef={headerRef}
        isDarkMode={isDarkMode}
      />

      <main
        className="container mx-auto px-6 md:px-12"
        style={{ paddingTop: headerHeight + 24 }}
      >
        <DashboardHeader username={user?.username} />

        <ApplicationsSection applications={applications} isDarkMode={isDarkMode} />
        <DevOpsSection devOpsTools={devOpsTools} isDarkMode={isDarkMode} />
        <ExternalSitesSection externalSites={externalSites} isDarkMode={isDarkMode} />
      </main>

      <DashboardFooter isDarkMode={isDarkMode} setFeedbackModal={feedbackProps.setFeedbackModal} />

      <FeedbackModal
        {...feedbackProps}
        isDarkMode={isDarkMode}
        user={user}
      />
    </div>
  );
};

export default UserDashboard;