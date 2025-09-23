import React from "react";

interface DashboardHeaderProps {
  username?: string;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ username }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <section className="dashboard-header relative">
      {/* Content Container */}
      <div className="relative z-10 px-8 py-12 pb-8 md:pb-6">
        <div className="max-w-4xl mx-auto">
          {/* Main Title */}
          <div className="text-center mb-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight 
              text-slate-900 dark:text-white transition-colors duration-300">
              <span className="inline-block opacity-90">{getGreeting()},</span>
              <span className="ml-2 font-semibold transition-colors duration-300
                text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-200">
                {username ?? "Guest"}
              </span>
            </h1>

            {/* Greeting + Username */}
            <div className="text-2xl font-medium mb-6 
              text-slate-700 dark:text-slate-300 transition-colors duration-300 mt-4">
              <span className="bg-clip-text text-transparent bg-gradient-to-r 
                from-violet-600 via-purple-600 to-purple-400 
                dark:from-violet-300 dark:via-purple-200 dark:to-slate-100">
                Explore Our Ecosystem
              </span> 
            </div>

            {/* Description */}
            <p className="text-lg max-w-2xl mx-auto leading-relaxed
              text-slate-600 dark:text-slate-400 transition-colors duration-300">
              Access all internal tools and applications from one central hub
            </p>
          </div>

          {/* Decorative line */}
          <div className="flex justify-center mt-6 mb-2">
            <div className="w-24 h-0.5 
              bg-gradient-to-r from-transparent via-purple-400 dark:via-purple-700 to-transparent 
              opacity-40 transition-colors duration-300">
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardHeader;
