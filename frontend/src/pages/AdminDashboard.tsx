import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { ThemedButton } from '../components/ThemedButton';
import { TopLeftLogo } from '../components/TopLeftLogo';
import { motion, AnimatePresence } from 'framer-motion';

// Types and interfaces
interface User {
  _id: string;
  username: string;
  role: string;
}

interface NewUser {
  username: string;
  password: string;
  role: 'developer' | 'Backend Developer' | 'UI/UX Designer' | '3D Engineer' | 'DevOps Engineer' | 'Test Engineer';
}

interface Feedback {
  _id: string;
  username: string;
  message: string;
  createdAt: string;
}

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

type ResourceType = 'application' | 'tool' | 'external';
type RightPanelTab = 'resources' | 'applications' | 'feedback';
type MobileView = 'create' | 'users' | 'resources';

const backendUrl = import.meta.env.VITE_BACKEND_URL;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  
  // State management
  const [newUser, setNewUser] = useState<NewUser>({ 
    username: '', 
    password: '', 
    role: 'developer' 
  });
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [filter, setFilter] = useState('');
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [applications, setApplications] = useState<Resource[]>([]);
  const [devOpsTools, setDevOpsTools] = useState<Resource[]>([]);
  const [externalSites, setExternalSites] = useState<Resource[]>([]);
  const [resourceType, setResourceType] = useState<ResourceType>('application');
  const [resourceForm, setResourceForm] = useState<Partial<Resource>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [selectedTab, setSelectedTab] = useState<RightPanelTab>('resources');
  const [mobileView, setMobileView] = useState<MobileView>('create');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(window.innerWidth >= 768 && window.innerWidth < 1024);

  // Fetch data functions
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${backendUrl}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  const fetchFeedbacks = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${backendUrl}/api/feedback`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeedbacks(res.data);
    } catch (err) {
      console.error('Failed to fetch feedback:', err);
    }
  };

  const fetchAllApplications = async () => {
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
      console.error('Failed to fetch applications:', err);
    }
  };

  // Handler functions
  const handleCreateUser = async () => {
    if (!newUser.username.trim() || !newUser.password.trim()) {
      alert('All fields are required.');
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${backendUrl}/api/admin/create-user`, newUser, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('User created successfully!');
      fetchUsers();
      setNewUser({ username: '', password: '', role: 'developer' });
    } catch (err) {
      console.error('Error creating user:', err);
      alert('Error creating user');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (_id: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${backendUrl}/api/admin/user/${_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Error deleting user');
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) {
      alert('Both fields required');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${backendUrl}/api/admin/change-password`,
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Password changed successfully');
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      console.error('Password change failed:', err);
      alert(err.response?.data?.message || 'Failed to change password');
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${backendUrl}/api/feedback/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeedbacks((prev) => prev.filter((fb) => fb._id !== id));
      alert('Feedback deleted');
    } catch (err) {
      console.error('Error deleting feedback:', err);
      alert('Failed to delete feedback');
    }
  };

  const handleCreateResource = async () => {
    if (!resourceForm.name || !resourceForm.description) {
      alert('Name and Description are required');
      return;
    }
    const formData = new FormData();
    Object.keys(resourceForm).forEach((key) => {
      if (resourceForm[key as keyof Resource]) {
        formData.append(key, resourceForm[key as keyof Resource]!);
      }
    });
    if (logoFile) formData.append('logo', logoFile);
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${backendUrl}/api/resources/${resourceType}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      alert('Created successfully');
      setResourceForm({});
      setLogoFile(null);
      fetchAllApplications();
    } catch (err) {
      console.error('Error:', err);
      alert('Failed to create');
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${backendUrl}/api/resources/${resourceType}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchAllApplications();
      alert('Deleted successfully');
    } catch (err) {
      console.error("Failed to delete:", err);
      alert('Delete failed');
    }
  };

  // Effects
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchFeedbacks();
    fetchAllApplications();
  }, []);

  // Helper functions
  const roleOrder = [
    'admin',
    'developer',
    'Backend Developer',
    'UI/UX Designer',
    '3D Engineer',
    'DevOps Engineer',
    'Test Engineer',
  ];

  const groupedUsers = roleOrder
    .map((role) => ({
      role,
      users: users.filter(
        (u) => u.role === role && u.username.toLowerCase().includes(filter.toLowerCase())
      ),
    }))
    .filter((group) => group.users.length > 0);

  const statusOptions = ['Demo', 'Live', 'Shared', 'Public', 'IoT', 'IIoT'];

  // Render functions
  const renderCreateUserForm = () => (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Username"
        value={newUser.username}
        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
        className={`w-full px-4 py-3 rounded-lg border focus:outline-none ${
          isDarkMode
            ? 'bg-slate-700 border-slate-600 focus:ring-2 focus:ring-blue-500'
            : 'bg-gray-50 border-gray-300 focus:ring-2 focus:ring-blue-400'
        }`}
      />
      <input
        type="password"
        placeholder="Password"
        value={newUser.password}
        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
        className={`w-full px-4 py-3 rounded-lg border focus:outline-none ${
          isDarkMode
            ? 'bg-slate-700 border-slate-600 focus:ring-2 focus:ring-blue-500'
            : 'bg-gray-50 border-gray-300 focus:ring-2 focus:ring-blue-400'
        }`}
      />
      <div className="relative w-full">
        <select
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value as NewUser['role'] })}
          className={`w-full appearance-none px-4 py-3 pr-10 rounded-lg border focus:outline-none ${
            isDarkMode
              ? 'bg-slate-700 border-slate-600 focus:ring-2 focus:ring-blue-500'
              : 'bg-gray-50 border-gray-300 focus:ring-2 focus:ring-blue-400'
          }`}
        >
          <option value="developer">Developer</option>
          <option value="Backend Developer">Backend Developer</option>
          <option value="UI/UX Designer">UI/UX Designer</option>
          <option value="3D Engineer">3D Engineer</option>
          <option value="DevOps Engineer">DevOps Engineer</option>
          <option value="Test Engineer">Test Engineer</option>
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      <button
        onClick={handleCreateUser}
        disabled={loading}
        className={`w-full py-3 rounded-lg font-medium flex items-center justify-center space-x-2 ${
          isDarkMode
            ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white'
            : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white'
        } transition-all`}
      >
        {loading ? (
          <>
            <span>Creating...</span>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create User</span>
          </>
        )}
      </button>
    </div>
  );

  const renderChangePasswordForm = () => (
    <div className="mt-6 pt-6 border-t dark:border-slate-600 border-gray-300">
      <h3 className="text-lg font-semibold mb-3">Change Admin Password</h3>
      <input
        type="password"
        placeholder="Old Password"
        value={oldPassword}
        onChange={(e) => setOldPassword(e.target.value)}
        className={`w-full px-4 py-3 rounded-lg border focus:outline-none mb-2 ${
          isDarkMode
            ? 'bg-slate-700 border-slate-600 focus:ring-2 focus:ring-blue-500'
            : 'bg-gray-50 border-gray-300 focus:ring-2 focus:ring-blue-400'
        }`}
      />
      <input
        type="password"
        placeholder="New Password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        className={`w-full px-4 py-3 rounded-lg border focus:outline-none ${
          isDarkMode
            ? 'bg-slate-700 border-slate-600 focus:ring-2 focus:ring-blue-500'
            : 'bg-gray-50 border-gray-300 focus:ring-2 focus:ring-blue-400'
        }`}
      />
      <button
        onClick={handleChangePassword}
        className={`w-full py-3 mt-2 rounded-lg font-medium flex items-center justify-center space-x-2 ${
          isDarkMode
            ? 'bg-purple-600 hover:bg-purple-700 text-white'
            : 'bg-purple-500 hover:bg-purple-600 text-white'
        } transition-all`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        <span>Change Password</span>
      </button>
    </div>
  );

  const renderUserGroups = () => (
    <>
      {groupedUsers.length === 0 ? (
        <p className="text-center italic text-sm text-gray-500 dark:text-gray-400 py-4">
          No users found.
        </p>
      ) : (
        groupedUsers.map((group) => (
          <div
            key={group.role}
            className={`mb-6 last:mb-0 rounded-xl shadow-lg border ${
              isDarkMode
                ? 'bg-slate-800/80 border-slate-700'
                : 'bg-white/90 border-gray-200'
            } p-5 transition-all duration-150`}
          >
            <h3 className="text-xl capitalize font-semibold mb-3">{group.role}</h3>
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-slate-700">
              <table className={`w-full table-auto ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <thead
                  className={`${
                    isDarkMode
                      ? 'bg-slate-700 text-gray-300'
                      : 'bg-gray-100 text-gray-800'
                  } text-sm capitalize tracking-wide`}
                >
                  <tr>
                    <th className="p-3 text-left rounded-tl-lg">Username</th>
                    <th className="p-3 text-right rounded-tr-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {group.users.map((user) => (
                    <tr
                      key={user._id}
                      className={`transition-colors duration-150 hover:${
                        isDarkMode ? 'bg-slate-700/60' : 'bg-gray-50'
                      }`}
                    >
                      <td className="p-3 py-1 rounded text-lg">{user.username}</td>
                      <td className="p-3 text-right">
                        {user.username !== 'admin' ? (
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            className={`px-3 py-1 rounded text-xs font-medium ${
                              isDarkMode
                                ? 'bg-red-600 hover:bg-red-700 text-white'
                                : 'bg-red-500 hover:bg-red-600 text-white'
                            } transition`}
                          >
                            Delete
                          </button>
                        ) : (
                          <span className="text-xs italic text-gray-400 dark:text-gray-500">Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </>
  );

  const renderResourceForm = () => (
    <div className="space-y-3 h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-3">Application & Site Setup</h3>
      <div className="relative w-full">
        <select
          value={resourceType}
          onChange={(e) => {
            setResourceType(e.target.value as ResourceType);
            setResourceForm({});
          }}
          className={`w-full px-4 py-3 pr-10 rounded-lg border appearance-none ${
            isDarkMode
              ? 'bg-slate-700 border-slate-600 text-white'
              : 'bg-white border-gray-300 text-black'
          }`}
        >
          <option value="application">Application</option>
          <option value="tool">DevOps Tool</option>
          <option value="external">External Site</option>
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <input
        placeholder="Name"
        value={resourceForm.name || ''}
        onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })}
        className={`w-full px-4 py-3 rounded-lg border ${
          isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
        }`}
      />

      <input
        placeholder="Description"
        value={resourceForm.description || ''}
        onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
        className={`w-full px-4 py-3 rounded-lg border ${
          isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
        }`}
      />

      {resourceType === 'application' && (
        <div className="relative w-full">
          <select
            value={resourceForm.status || ''}
            onChange={(e) => setResourceForm({ ...resourceForm, status: e.target.value })}
            className={`w-full px-4 py-3 pr-10 rounded-lg border appearance-none ${
              isDarkMode ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-black'
            }`}
          >
            <option value="">Select Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      )}

      {resourceType === 'application' && (
        <>
          <input
            placeholder="Frontend URL"
            value={resourceForm.frontendUrl || ''}
            onChange={(e) => setResourceForm({ ...resourceForm, frontendUrl: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${
              isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
            }`}
          />
          <input
            placeholder="Backend URL"
            value={resourceForm.backendUrl || ''}
            onChange={(e) => setResourceForm({ ...resourceForm, backendUrl: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${
              isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
            }`}
          />
          <input
            placeholder="Socket URL"
            value={resourceForm.socketUrl || ''}
            onChange={(e) => setResourceForm({ ...resourceForm, socketUrl: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${
              isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
            }`}
          />
          <input
            placeholder="Database URL"
            value={resourceForm.databaseUrl || ''}
            onChange={(e) => setResourceForm({ ...resourceForm, databaseUrl: e.target.value })}
            className={`w-full px-4 py-3 rounded-lg border ${
              isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
            }`}
          />
        </>
      )}

      {resourceType === 'tool' && (
        <input
          placeholder="Tool URL"
          value={resourceForm.toolUrl || ''}
          onChange={(e) => setResourceForm({ ...resourceForm, toolUrl: e.target.value })}
          className={`w-full px-4 py-3 rounded-lg border ${
            isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
          }`}
        />
      )}

      {resourceType === 'external' && (
        <input
          placeholder="Site URL"
          value={resourceForm.siteUrl || ''}
          onChange={(e) => setResourceForm({ ...resourceForm, siteUrl: e.target.value })}
          className={`w-full px-4 py-3 rounded-lg border ${
            isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-300'
          }`}
        />
      )}

      <label
        className={`block w-full px-4 py-3 border rounded-lg cursor-pointer text-center ${
          isDarkMode ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-300'
        }`}
      >
        {logoFile ? logoFile.name : 'Choose Logo'}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
        />
      </label>

      <button
        onClick={handleCreateResource}
        className={`w-full py-3 rounded-lg font-medium mt-auto ${
          isDarkMode
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
      >
        ➕ Create {resourceType === 'application' ? 'App' : resourceType === 'tool' ? 'Tool' : 'Site'}
      </button>
    </div>
  );

  const renderApplicationsList = () => (
    <div className="h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-3">All Applications</h3>
      <div className="flex-1 max-h-[650px] overflow-y-auto pr-1 minimal-scrollbar space-y-3">
        {[...applications, ...devOpsTools, ...externalSites].length === 0 ? (
          <p className="text-sm italic text-gray-500">No applications found.</p>
        ) : (
          [...applications, ...devOpsTools, ...externalSites].map((app) => (
            <div
              key={app._id}
              className={`p-3 rounded-md ${
                isDarkMode ? 'bg-slate-700/70' : 'bg-gray-100/80'
              } flex justify-between items-center`}
            >
              <div>
                <p className="font-medium text-xm">{app.name}</p>
                <p className="text-xs text-gray-400">{app.description}</p>
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Delete this application?')) {
                    if (applications.find(a => a._id === app._id)) {
                      handleDeleteResource(app._id);
                    } else if (devOpsTools.find(t => t._id === app._id)) {
                      setResourceType('tool');
                      handleDeleteResource(app._id);
                    } else if (externalSites.find(s => s._id === app._id)) {
                      setResourceType('external');
                      handleDeleteResource(app._id);
                    }
                  }
                }}
                className="text-red-500 hover:text-red-700"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderFeedbackList = () => (
    <div className="h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-3">Feedback & Queries</h3>
      <div className="flex-1 max-h-[650px] overflow-y-auto pr-1 minimal-scrollbar space-y-3">
        {feedbacks.length === 0 ? (
          <p className="text-sm italic text-gray-500">No feedback yet.</p>
        ) : (
          feedbacks.map((fb) => (
            <div
              key={fb._id}
              className={`p-3 rounded-md ${
                isDarkMode ? 'bg-slate-700/70' : 'bg-gray-100/80'
              }`}
            >
              <p className="font-medium">👤 {fb.username}</p>
              <p className="mt-1">{fb.message}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(fb.createdAt).toLocaleString()}
              </p>
              <button
                onClick={() => handleDeleteFeedback(fb._id)}
                className="mt-2 ml-auto block text-xs text-red-500 hover:text-red-700"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderDesktopLayout = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
      {/* Left Panel - Create User */}
      <div className="lg:col-span-3 h-full">
        <div
          className={`h-full flex flex-col ${
            isDarkMode
              ? 'bg-slate-800/80 border-slate-700'
              : 'bg-white/90 border-gray-200'
          } rounded-xl shadow-lg border p-6 transition-transform hover:scale-[1.01]`}
        >
          <h2 className="text-2xl font-semibold mb-6">Create New User</h2>
          {renderCreateUserForm()}
          {renderChangePasswordForm()}
          <div className="mt-auto pt-6 border-t dark:border-slate-600 border-gray-300">
            <p className="text-sm mb-4 text-center">Want to view internal tools as admin?</p>
            <div className="space-y-3">
              <ThemedButton
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7m-7-7v10" />
                  </svg>
                }
                onClick={() => navigate('/dashboard')}
                fullWidth
              >
                Go to Dashboard
              </ThemedButton>
              <ThemedButton
                variant="danger"
                onClick={() => {
                  localStorage.removeItem('token');
                  navigate('/login');
                }}
                fullWidth
              >
                Logout
              </ThemedButton>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Panel - All Users */}
      <div className="lg:col-span-5 h-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">All Users</h2>
          <input
            type="text"
            placeholder="Filter users..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`w-1/3 px-3 py-2 rounded-lg border text-sm focus:outline-none ${
              isDarkMode
                ? 'bg-slate-700 border-slate-600 text-gray-200 focus:ring-2 focus:ring-purple-500'
                : 'bg-gray-50 border-gray-300 text-gray-700 focus:ring-2 focus:ring-purple-400'
            }`}
          />
        </div>
        <div className="flex-1 max-h-[750px] overflow-y-auto pr-1 minimal-scrollbar">
          {renderUserGroups()}
        </div>
      </div>

      {/* Right Panel - Tabs */}
      <div className="lg:col-span-4 h-full">
        <div
          className={`h-full flex flex-col ${
            isDarkMode
              ? 'bg-slate-800/80 border-slate-700'
              : 'bg-white/90 border-gray-200'
          } rounded-xl shadow-lg border p-6`}
        >
          {/* Tabs */}
          <div className="flex gap-2 mb-5 -mx-5 px-5">
            {[
              { key: 'resources', label: 'Manage Resources' },
              { key: 'applications', label: 'All Applications' },
              { key: 'feedback', label: 'Feedback & Queries' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as RightPanelTab)}
                className={`flex-1 py-2 px-3 text-sm font-semibold rounded-full transition-all duration-200 capitalize
                  ${
                    selectedTab === tab.key
                      ? 'bg-purple-600 text-white shadow-md'
                      : isDarkMode
                      ? 'text-gray-300 hover:bg-slate-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            {selectedTab === 'resources' && renderResourceForm()}
            {selectedTab === 'applications' && renderApplicationsList()}
            {selectedTab === 'feedback' && renderFeedbackList()}
          </div>
        </div>
      </div>
    </div>
  );

  const renderMobileLayout = () => (
    <div className="h-full overflow-y-auto minimal-scrollbar">
      <AnimatePresence mode="wait">
        {mobileView === 'create' && (
          <motion.div
            key="create"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <div className={`h-full flex flex-col ${
              isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-gray-200'
            } rounded-xl shadow-lg p-4 mb-4 border space-y-4`}>
              <h2 className="text-xl font-semibold">Create New User</h2>
              {renderCreateUserForm()}
              {renderChangePasswordForm()}
              <div className="mt-auto pt-4 border-t dark:border-slate-600 border-gray-300">
                <div className="space-y-3">
                  <ThemedButton
                    icon={
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7m-7-7v10" />
                      </svg>
                    }
                    onClick={() => navigate('/dashboard')}
                    fullWidth
                  >
                    Go to Dashboard
                  </ThemedButton>
                  <ThemedButton
                    variant="danger"
                    onClick={() => {
                      localStorage.removeItem('token');
                      navigate('/login');
                    }}
                    fullWidth
                  >
                    Logout
                  </ThemedButton>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {mobileView === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="h-full space-y-4"
          >
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <input
                type="text"
                placeholder="🔍 Filter users..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border text-sm focus:outline-none ${
                  isDarkMode
                    ? 'bg-slate-700 border-slate-600 text-gray-200 focus:ring-2 focus:ring-purple-500'
                    : 'bg-gray-50 border-gray-300 text-gray-700 focus:ring-2 focus:ring-purple-400'
                }`}
              />
            </motion.div>
            
            {renderUserGroups()}
          </motion.div>
        )}

        {mobileView === 'resources' && (
          <motion.div
            key="resources"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <div className={`h-full flex flex-col ${
              isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-gray-200'
            } rounded-xl shadow-lg border p-4`}>
              {/* Mobile Tabs */}
              <div className="flex gap-1 mb-4 -mx-3 px-3">
                {[
                  { key: 'resources', label: 'Manage' },
                  { key: 'applications', label: 'Apps' },
                  { key: 'feedback', label: 'Feedback' },
                ].map((tab) => (
                  <motion.button
                    key={tab.key}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedTab(tab.key as RightPanelTab)}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-full transition-all duration-200 ${
                      selectedTab === tab.key
                        ? 'bg-purple-600 text-white shadow-md'
                        : isDarkMode
                        ? 'text-gray-300 hover:bg-slate-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                  </motion.button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto minimal-scrollbar">
                {selectedTab === 'resources' && renderResourceForm()}
                {selectedTab === 'applications' && renderApplicationsList()}
                {selectedTab === 'feedback' && renderFeedbackList()}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderTabletLayout = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
      {/* Left Column */}
      <div className="space-y-4">
        {/* Create User Panel */}
        <div className={`rounded-xl shadow-lg border p-4 ${
          isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-gray-200'
        }`}>
          <h2 className="text-xl font-semibold mb-4">Create New User</h2>
          {renderCreateUserForm()}
          {renderChangePasswordForm()}
          <div className="mt-4 pt-4 border-t dark:border-slate-600 border-gray-300">
            <div className="space-y-2">
              <ThemedButton
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7m-7-7v10" />
                  </svg>
                }
                onClick={() => navigate('/dashboard')}
                fullWidth
              >
                Go to Dashboard
              </ThemedButton>
              <ThemedButton
                variant="danger"
                onClick={() => {
                  localStorage.removeItem('token');
                  navigate('/login');
                }}
                fullWidth
              >
                Logout
              </ThemedButton>
            </div>
          </div>
        </div>

        {/* Resources Panel */}
        <div className={`rounded-xl shadow-lg border p-4 ${
          isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-gray-200'
        }`}>
          <div className="flex gap-1 mb-4">
            {[
              { key: 'resources', label: 'Manage' },
              { key: 'applications', label: 'Apps' },
              { key: 'feedback', label: 'Feedback' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key as RightPanelTab)}
                className={`flex-1 py-2 px-3 text-xs font-semibold rounded-full ${
                  selectedTab === tab.key
                    ? 'bg-purple-600 text-white shadow-md'
                    : isDarkMode
                    ? 'text-gray-300 hover:bg-slate-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="h-96 overflow-y-auto">
            {selectedTab === 'resources' && renderResourceForm()}
            {selectedTab === 'applications' && renderApplicationsList()}
            {selectedTab === 'feedback' && renderFeedbackList()}
          </div>
        </div>
      </div>

      {/* Right Column - Users */}
      <div className={`rounded-xl shadow-lg border p-4 ${
        isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">All Users</h2>
          <input
            type="text"
            placeholder="Filter users..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`w-1/2 px-3 py-2 rounded-lg border text-sm focus:outline-none ${
              isDarkMode
                ? 'bg-slate-700 border-slate-600 text-gray-200 focus:ring-2 focus:ring-purple-500'
                : 'bg-gray-50 border-gray-300 text-gray-700 focus:ring-2 focus:ring-purple-400'
            }`}
          />
        </div>
        <div className="h-[calc(100%-60px)] overflow-y-auto">
          {renderUserGroups()}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`h-screen flex flex-col ${
  isDarkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-gray-800'
} transition-colors duration-300 p-4 sm:p-6`}>
  {/* Header */}
  <div className="flex justify-between items-center mb-6 relative">
    <TopLeftLogo />
    
    {/* Centered Title using absolute positioning */}
    <h1 className="absolute left-1/2 transform -translate-x-1/2 text-2xl md:text-3xl font-bold">
      Admin Dashboard
    </h1>

    {/* Theme toggle on the right */}
    <div className="flex items-center space-x-4 ml-auto">
      <button
        onClick={toggleTheme}
        className={`p-2 rounded-full ${
          isDarkMode ? 'text-yellow-300' : 'text-gray-700' 
        }`}
      >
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

      {/* Mobile Navigation Tabs */}
      {(isMobile || isTablet) && (
        <div className="flex mb-4 rounded-lg bg-gray-200 dark:bg-slate-700 p-1">
          {[
            { key: 'create', label: 'Create', icon: '➕' },
            { key: 'users', label: 'Users', icon: '👥' },
            { key: 'resources', label: 'Tools', icon: '🛠️' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setMobileView(tab.key as any)}
              className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 flex items-center justify-center space-x-1 ${
                mobileView === tab.key
                  ? isDarkMode
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-purple-500 text-white shadow-md'
                  : isDarkMode
                  ? 'text-gray-300 hover:bg-slate-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {isMobile ? renderMobileLayout() : isTablet ? renderTabletLayout() : renderDesktopLayout()}
      </div>

      {/* Global Styles */}
      <style>{`
        .minimal-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: ${isDarkMode ? '#6e6d727a' : '#8b5cf6'} transparent;
        }
        .minimal-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .minimal-scrollbar::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? '#8b5cf6' : '#7c3aed'};
          border-radius: 3px;
        }
        .minimal-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
      `}</style>
    </div>
  );
}