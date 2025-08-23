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

const backendUrl = import.meta.env.VITE_BACKEND_URL;

// Define types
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

// Type guard to ensure status is valid
const isValidStatus = (status: string | undefined): status is AppStatus => {
  const validStatuses: AppStatus[] = ['Demo', 'Live', 'Shared', 'Public', 'IoT', 'IIoT'];
  return validStatuses.includes(status as AppStatus);
};


export default function UserDashboard() {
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
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  // Fetch dynamic resources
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
      alert('✅ Thank you for your feedback!');
      setFeedback('');
      setFeedbackModal(false);
    } catch (err) {
      console.error('❌ Feedback submission failed:', err);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    fetchResources();
  }, []);

  if (isLoading) {
    return <LoadingScreen onComplete={handleLoadComplete} />;
  }

  return (
    <div
      className={`min-h-screen ${
        isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'
      } transition-colors duration-300`}
    >
      {/* Header */}
      <header
        className={`py-4 px-6 md:px-12 flex justify-between items-center shadow-md ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}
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

        {/* Application Section */}
        <section className="mb-16 animate-fadeIn">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <img
              src={logoMap.externalDefault}
              alt="App Icon"
              className="w-16 h-16 mr-2"
            />
            {' '}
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
                    key={app._id}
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
            <img
              src={logoMap.default}
              alt="DevOps Icon"
              className="w-16 h-16 mr-2"
            />
            {' '}
            DevOps Tools
          </h3>
          {devOpsTools.length === 0 ? (
            <p className="text-gray-500 italic">No DevOps tools available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {devOpsTools.map((tool, index) => (
                <DevOpsToolCard
                  key={tool._id}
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
            <img
              src={logoMap.devopsDefault}
              alt="External Icon"
              className="w-12 h-12 mr-2"
            />
            {' '}
            External Sites
          </h3>
          {externalSites.length === 0 ? (
            <p className="text-gray-500 italic">No external sites available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {externalSites.map((site, index) => (
                <ExternalSiteCard
                  key={site._id}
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
        className={`relative w-full py-12 ${
          isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
        } border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}
      >
        {/* Feedback Button */}
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={() => setFeedbackModal(true)}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 transition"
          >
            💬 Feedback / Queries
          </button>
        </div>

        {/* Footer Content */}
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="footer-brand">
            <div className="company-logo flex items-center mb-4">
              <img src={logoMap.aalai} alt="Logo" className="w-14 h-14 mr-2" />
              <div>
                <h3 className="text-lg font-semibold">AALAI</h3>
                <span className="block text-sm">IMMERSIVE TECH</span>
              </div>
            </div>
            <p className="text-sm">Innovative solutions for the future</p>
          </div>
          <div className="footer-info">
            <div className="manager-info mb-4">
              <h4 className="text-lg font-semibold">Managed by</h4>
              <p className="manager-name font-medium">Marikannan Sankarraj</p>
              <a
                href="mailto:marikannan@hexrfactory.com"
                className="text-blue-500 hover:text-blue-600"
              >
                marikannan@hexrfactory.com
              </a>
            </div>
          </div>
          <div className="footer-info">
            <p className="company-name font-medium">
              AALAI IMMERSIVE TECH PRIVATE LIMITED
            </p>
            <p className="copyright text-sm mt-2">&copy; 2025 • All rights reserved</p>
          </div>
        </div>
      </footer>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div
            className={`${
              isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'
            } rounded-lg p-6 shadow-2xl w-full max-w-md mx-4`}
          >
            <h2 className="text-xl font-bold mb-4">Submit Feedback / Any Queries</h2>
            <p className="text-sm mb-3 text-gray-500">
              Logged in as: <strong>{username}</strong>
            </p>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              placeholder="We value your input..."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600'
                  : 'bg-gray-50 border-gray-300'
              }`}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setFeedbackModal(false)}
                disabled={submitting}
                className={`px-4 py-2 rounded ${
                  isDarkMode
                    ? 'bg-gray-600 hover:bg-gray-500'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={submitFeedback}
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-70"
              >
                {submitting ? 'Sending...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}