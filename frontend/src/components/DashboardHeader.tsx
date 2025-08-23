import React from 'react';

const DashboardHeader: React.FC = () => {
  return (
    <section className="dashboard-header mb-12 text-center animate-fadeIn">
      <h2 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-violet-500 to-indigo-600 bg-clip-text text-transparent">
        Explore Our Ecosystem
      </h2>
      <p className="text-lg opacity-80 max-w-xl mx-auto">
        Access all internal tools and applications from one central hub
      </p>
    </section>
  );
};

export default DashboardHeader;