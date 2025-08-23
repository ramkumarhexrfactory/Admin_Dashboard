// import React, { useEffect, useState } from 'react';
// import { Outlet } from 'react-router-dom';
// import IntroLoader from './IntroLoader';
// import TopLeftLogo from './TopLeftLogo';
// import { useTheme } from '../hooks/useTheme';

// const Layout: React.FC = () => {
//   const { isDarkMode, toggleTheme } = useTheme();
//   const [loadingComplete, setLoadingComplete] = useState<boolean>(false);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setLoadingComplete(true);
//     }, 5000); // 5 seconds
//     return () => clearTimeout(timer);
//   }, []);

//   return (
//     <>
//       {!loadingComplete && <IntroLoader isDarkMode={isDarkMode} />}
//       {loadingComplete && (
//         <>
//           {/* Theme Toggle */}
//           <div className="absolute top-4 right-4 z-20">
//             <button
//               onClick={toggleTheme}
//               className={`p-3 rounded-full shadow-lg transition-all duration-300 ${
//                 isDarkMode
//                   ? 'bg-slate-700 hover:bg-slate-600 text-yellow-400'
//                   : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200'
//               }`}
//               aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
//             >
//               {isDarkMode ? (
//                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
//                   <path
//                     fillRule="evenodd"
//                     d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zM17.293 11a1 1 0 100-2h-1a1 1 0 100 2h1z"
//                   />
//                 </svg>
//               ) : (
//                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
//                   <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
//                 </svg>
//               )}
//             </button>
//           </div>

//           {/* Logo */}
//           <TopLeftLogo />

//           {/* Render Page Content */}
//           <Outlet />
//         </>
//       )}
//     </>
//   );
// };

// export default Layout;