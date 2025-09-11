import React, { useState, useEffect } from 'react';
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

const isValidStatus = (status: string | undefined): status is AppStatus => {
  const validStatuses: AppStatus[] = ['Demo', 'Live', 'Shared', 'Public', 'IoT', 'IIoT'];
  return validStatuses.includes(status as AppStatus);
};

const backendUrl = import.meta.env.VITE_BACKEND_URL;

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Dynamic Resources
  const [applications, setApplications] = useState<Resource[]>([]);
  const [devOpsTools, setDevOpsTools] = useState<Resource[]>([]);
  const [externalSites, setExternalSites] = useState<Resource[]>([]);

  const username = localStorage.getItem('username') || 'Anonymous User';

  const handleLoadComplete = () => {
    setTimeout(() => setIsLoading(false), 500);
  };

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
      {/* Header */}
      <header
        className={`py-4 px-6 md:px-12 flex justify-between items-center shadow-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
      >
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
            className="px-6 py-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 transition"
          >
            🔐 Logout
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
      </header>

      {/* Main Content */}
      <main className="container mx-auto py-12 px-6 md:px-12">
        <DashboardHeader />

        {/* Applications Section */}
        <section className="mb-16 animate-fadeIn">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <img src={logoMap.externalDefault} alt="App Icon" className="w-16 h-16 mr-2" />
            Applications
          </h3>
          {applications.length === 0 ? (
            <p className="text-gray-500 italic">No applications available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {applications.map((app, index) => {
                const status: AppStatus = isValidStatus(app.status) ? app.status : 'Demo';
                return (
                  <ApplicationCard
                    key={`${app._id}-${isDarkMode}`} // ✅ Theme-sensitive key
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

        {/* DevOps Tools Section */}
        <section className="mb-16 animate-fadeIn">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <img src={logoMap.default} alt="DevOps Icon" className="w-16 h-16 mr-2" />
            DevOps Tools
          </h3>
          {devOpsTools.length === 0 ? (
            <p className="text-gray-500 italic">No DevOps tools available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {devOpsTools.map((tool, index) => (
                <DevOpsToolCard
                  key={`${tool._id}-${isDarkMode}`} // ✅ Theme-sensitive key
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

        {/* External Sites Section */}
        <section className="mb-16 animate-fadeIn">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <img src={logoMap.devopsDefault} alt="External Icon" className="w-12 h-12 mr-2" />
            External Sites
          </h3>
          {externalSites.length === 0 ? (
            <p className="text-gray-500 italic">No external sites available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {externalSites.map((site, index) => (
                <ExternalSiteCard
                  key={`${site._id}-${isDarkMode}`} // ✅ Theme-sensitive key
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
      </main>


          {/* Footer */}
          <footer
            className={`relative w-full py-16 ${
              isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
            } border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}
          >
            {/* Top Decorative Line */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-30"></div>

            {/* "Share Your Thoughts" Floating Button - Centered Above Footer */}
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

            {/* Main Footer Content */}
            <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-10 relative">
              
              {/* === 1. Brand Section === */}
              <div className="footer-brand">
                <div className="company-logo flex items-center mb-4">
                  <img src={logoMap.aalai} alt="AALAI Logo" className="w-14 h-14 mr-3" />
                  <div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">AALAI</h3>
                    <span className={`block text-sm font-light ${isDarkMode ? 'text-gray-200' : 'text-gray-600'}`}>IMMERSIVE TECH</span>
                  </div>
                </div>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} leading-relaxed max-w-xs`}>
                  Innovative solutions for the future of immersive products and digital twins.
                </p>
              </div>

              {/* === 2. Managed By Section === */}
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wide text-purple-600 mb-3">
                  Managed by
                </h4>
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

                {/* Note about X/Twitter being unavailable */}
                <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} mt-4`}>
                  For any questions, please use the{' '}
                  <strong className={`${isDarkMode ? 'text-gray-200' : 'text-gray-800'} whitespace-nowrap`}>Share Your Thoughts</strong> button above.
                </p>
              </div>

              {/* === 3. Company Info & Social Links === */}
              <div className="footer-info">
                <div className="space-y-5">
                  <div>
                    <p className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>AALAI IMMERSIVE TECH PRIVATE LIMITED</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'} mt-2`}>&copy; 2025 • All rights reserved</p>
                  </div>

                  {/* Social Icons */}
                  <div className="flex space-x-4">
                    {/* X/Twitter - Handle with caution since page is restricted */}
                    <a
                      href="https://x.com/hexrfactory"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-9 h-9 rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} flex items-center justify-center hover:bg-purple-600 transition-all duration-200 transform hover:scale-105`}
                      aria-label="Follow on X"
                    >
                      <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'}`}>𝕏</span>
                    </a>

                    {/* LinkedIn */}
                    <a
                      href="https://www.linkedin.com/company/hexrfactory/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-9 h-9 rounded-full ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'} flex items-center justify-center hover:bg-purple-600 transition-all duration-200 transform hover:scale-105`}
                      aria-label="Follow on LinkedIn"
                    >
                      <svg className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-gray-800'}`} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>

                    {/* Facebook */}
                    <a
                      href="https://www.facebook.com/hexrfactory/"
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
                </div>
              </div>
            </div>

            {/* Bottom Decorative Line */}
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-30"></div>
          </footer>

          {/* Enhanced Feedback Modal */}
          {feedbackModal && (
            <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 backdrop-blur-sm">
              <div
                className={`${
                  isDarkMode ? 'bg-gray-900 text-white border border-gray-700' : 'bg-white text-gray-800 border border-gray-200'
                } rounded-xl p-8 shadow-2xl w-full max-w-md mx-4 relative transform transition-all`}
              >
                {/* Close Button */}
                <button
                  onClick={() => setFeedbackModal(false)}
                  className={`absolute top-4 right-4 ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'} transition-colors`}
                >
                  ✕
                </button>

                <div className="text-center md:text-left">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-white mb-4 mx-auto md:mx-0">
                    💬
                  </div>
                  <h2 className="text-2xl font-bold">Share Your Thoughts</h2>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
                    We're here to assist you, <strong>{username}</strong>
                  </p>
                </div>

                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  placeholder="How can we improve your experience? Share feedback or queries..."
                  className={`w-full px-4 py-3 mt-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none ${
                    isDarkMode
                      ? 'bg-gray-800 border border-gray-700 placeholder-gray-500 text-white'
                      : 'bg-gray-50 border border-gray-300 placeholder-gray-400 text-gray-800'
                  }`}
                />

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setFeedbackModal(false)}
                    disabled={submitting}
                    className={`px-5 py-2.5 rounded-lg text-sm font-medium ${
                      isDarkMode
                        ? 'bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white'
                        : 'bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-800'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitFeedback}
                    disabled={submitting}
                    className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:from-purple-700 hover:to-indigo-800 transition-all shadow-md disabled:opacity-70 flex items-center text-sm"
                  >
                    {submitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : 'Submit'}
                  </button>
                </div>
              </div>
            </div>
          )}
    </div>
  );
};

export default UserDashboard;