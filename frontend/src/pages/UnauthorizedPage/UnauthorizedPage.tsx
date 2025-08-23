import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './UnauthorizedPage.css';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Add any initialization logic here
  }, []);

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="unauthorized-container">
      {/* Decorative clouds */}
      <div className="cloud cloud-1"></div>
      <div className="cloud cloud-2"></div>
      <div className="cloud cloud-3"></div>
      
      {/* Ground */}
      <div className="ground"></div>
      
      {/* Fence */}
      <div className="fence"></div>
      
      {/* Cow animation */}
      <div className="cow">
        <div className="head">
          <div className="face"></div>
        </div>
        <div className="leg b l"></div>
        <div className="leg b r"></div>
        <div className="leg f l"></div>
        <div className="leg f r"></div>
        <div className="tail"></div>
      </div>
      
      {/* Well with home button */}
      <div className="well">
        <button className="home-btn" onClick={handleGoHome}>
          Go Home
        </button>
      </div>
      
      {/* Error text */}
      <div className="text-box">
        <h1>401</h1>
        <p>Sorry, You don't have access there...</p>
      </div>
      
      {/* Additional message */}
      <div className="message">
        <p>You need proper authentication to view this page.</p>
      </div>
    </div>
  );
};

export default UnauthorizedPage;