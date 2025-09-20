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

// Custom hook for managing resources
const useResources = () => {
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

  return {
    applications,
    devOpsTools,
    externalSites,
    fetchResources
  };
};

// Custom hook for managing user data
const useUser = () => {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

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

// Custom hook for managing scroll progress
const useScrollProgress = (headerRef: React.RefObject<HTMLElement>) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(64);

  // Measure header height and watch for changes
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
  }, []);

  // Update scroll progress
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
    handleScroll(); // initial

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return { scrollProgress, headerHeight };
};

// Custom hook for feedback modal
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

  const handleAbort = () => {
    if (window.confirm('⚠️ Abort transmission? Your feedback will be lost.')) {
      setFeedback('');
      setFeedbackModal(false);
    }
  };

  return {
    feedbackModal,
    setFeedbackModal,
    feedback,
    setFeedback,
    submitting,
    submitFeedback,
    handleAbort
  };
};

// Header Component
const DashboardHeaderSection: React.FC<{
  navigate: (path: string) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  headerRef: React.RefObject<HTMLElement>;
  scrollProgress: number;
}> = ({ navigate, isDarkMode, toggleTheme, headerRef, scrollProgress }) => (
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

    {/* Scroll Progress Bar */}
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
  </header>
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
const DevOpsToolsSection: React.FC<{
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

// Feedback Modal Components
const FeedbackModal: React.FC<{
  feedbackModal: boolean;
  setFeedbackModal: (value: boolean) => void;
  feedback: string;
  setFeedback: (value: string) => void;
  submitting: boolean;
  submitFeedback: () => void;
  handleAbort: () => void;
  isDarkMode: boolean;
  user: { username: string; role: string } | null;
}> = ({ 
  feedbackModal, 
  setFeedbackModal, 
  feedback, 
  setFeedback, 
  submitting, 
  submitFeedback, 
  handleAbort, 
  isDarkMode, 
  user 
}) => {
  if (!feedbackModal) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex justify-center items-center z-50">
      <div className="relative w-full max-w-md mx-4">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-indigo-500/20 to-violet-500/20 rounded-3xl blur-xl animate-pulse"></div>

        <div
          className={`relative ${
            isDarkMode ? 'bg-gray-900/90 border-purple-400/30' : 'bg-white/95 border-purple-300/40'
          } backdrop-blur-xl rounded-3xl p-8 border shadow-2xl`}
        >
          {/* Close Button */}
          <div className="absolute -top-3 -right-3">
            <button
              onClick={() => setFeedbackModal(false)}
              className="group relative w-10 h-10 rounded-full backdrop-blur-lg border border-purple-400/50 flex items-center justify-center transition-all duration-300 hover:scale-110"
            >
              <svg
                className={`w-5 h-5 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h2 className={`text-2xl font-bold mb-2 text-transparent bg-clip-text ${
                isDarkMode
                  ? 'bg-gradient-to-r from-purple-400 via-indigo-400 to-violet-400'
                  : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600'
              }`}>
              NEURAL FEEDBACK
            </h2>
            <p className={`text-sm font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              USER: {(user?.username ?? "").toUpperCase()} | STATUS: CONNECTED
            </p>
          </div>

          {/* Textarea */}
          <div className="mb-6">
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              placeholder="TRANSMIT YOUR THOUGHTS..."
              className={`w-full p-4 rounded-2xl resize-none font-mono text-sm focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'bg-black/40 border border-purple-400/50 text-purple-100 placeholder-purple-400/70'
                  : 'bg-purple-50/50 border border-purple-300/50 text-purple-900 placeholder-purple-500/70'
              }`}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-between items-center">
            <button
              onClick={handleAbort}
              className={`px-6 py-2 rounded-xl font-mono text-sm transition-all ${
                isDarkMode
                  ? 'border border-red-400/50 text-red-400 hover:bg-red-500/20'
                  : 'border border-red-300 text-red-600 hover:bg-red-100'
              }`}
            >
              ABORT
            </button>

            <button
              onClick={submitFeedback}
              disabled={submitting || !feedback.trim()}
              className="px-8 py-3 rounded-xl font-mono font-bold text-sm bg-gradient-to-r from-purple-500 to-violet-500 text-white disabled:opacity-50 transition-all"
            >
              {submitting ? 'TRANSMITTING...' : 'TRANSMIT'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Footer Component
const FooterSection: React.FC<{
  isDarkMode: boolean;
  setFeedbackModal: (value: boolean) => void;
}> = ({ isDarkMode, setFeedbackModal }) => (
  <footer
    className={`relative w-full py-16 ${
      isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600'
    } border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}
  >
    {/* Share Button */}
    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
      <button
        onClick={() => setFeedbackModal(true)}
        className="px-6 py-3 rounded-full bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-gray-700 transition-all shadow-lg flex items-center space-x-2 font-medium border border-purple-200 dark:border-purple-800"
      >
        <span>Share Your Thoughts</span>
      </button>
    </div>

    {/* Footer Content */}
    <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-10">
      {/* Brand */}
      <div>
        <div className="flex items-center mb-4">
          <img src={logoMap.aalai} alt="AALAI Logo" className="w-14 h-14 mr-3" />
          <div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">AALAI</h3>
            <span className={`block text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-600'}`}>
              IMMERSIVE TECH
            </span>
          </div>
        </div>
      </div>

      {/* Management */}
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-wide text-purple-600 mb-3">Managed by</h4>
        <p className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>Marikannan Sankarraj</p>
        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Managing Director</p>
      </div>

      {/* Social */}
      <div>
        <p className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          AALAI IMMERSIVE TECH PRIVATE LIMITED
        </p>
        <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'} mt-2`}>
          &copy; 2025 • All rights reserved
        </p>
      </div>
    </div>
  </footer>
);

// Main Component
const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const headerRef = useRef<HTMLElement | null>(null);

  // Custom hooks
  const user = useUser();
  const { applications, devOpsTools, externalSites, fetchResources } = useResources();
  const { scrollProgress, headerHeight } = useScrollProgress(headerRef);
  const feedbackHook = useFeedbackModal();

  const handleLoadComplete = () => {
    setTimeout(() => setIsLoading(false), 500);
  };

  // Fetch resources on mount
  useEffect(() => {
    // Don't pass fetchResources as dependency - it's stable from the hook
    const loadData = async () => {
      await fetchResources();
    };
    loadData();
  }, []); // Empty dependency array is correct here

  if (isLoading) {
    return <LoadingScreen onComplete={handleLoadComplete} />;
  }

  return (
    <div
      className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-800'} transition-colors duration-300`}
    >
      <DashboardHeaderSection
        navigate={navigate}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        headerRef={headerRef}
        scrollProgress={scrollProgress}
      />

      <main
        className="container mx-auto px-6 md:px-12"
        style={{ paddingTop: headerHeight + 24 }}
      >
        <DashboardHeader username={user?.username} />
        <ApplicationsSection applications={applications} isDarkMode={isDarkMode} />
        <DevOpsToolsSection devOpsTools={devOpsTools} isDarkMode={isDarkMode} />
        <ExternalSitesSection externalSites={externalSites} isDarkMode={isDarkMode} />
      </main>

      <FooterSection isDarkMode={isDarkMode} setFeedbackModal={feedbackHook.setFeedbackModal} />

      <FeedbackModal
        feedbackModal={feedbackHook.feedbackModal}
        setFeedbackModal={feedbackHook.setFeedbackModal}
        feedback={feedbackHook.feedback}
        setFeedback={feedbackHook.setFeedback}
        submitting={feedbackHook.submitting}
        submitFeedback={feedbackHook.submitFeedback}
        handleAbort={feedbackHook.handleAbort}
        isDarkMode={isDarkMode}
        user={user}
      />
    </div>
  );
};

export default UserDashboard;       