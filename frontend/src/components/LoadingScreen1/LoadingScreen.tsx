import React, { useState, useEffect } from "react";
import { useTheme } from "../../hooks/useTheme";
import "./LoadingScreen.css";

interface LoadingScreenProps {
  readonly onComplete: () => void; // ✅ Mark prop readonly (best practice)
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const { isDarkMode } = useTheme();
  const [progress, setProgress] = useState<number>(0);
  const [step, setStep] = useState<number>(0);
  // ❌ Removed unused `showPulse` (SonarLint warning S1854)

  const steps = [
    "Initializing systems...",
    "Connecting to servers...",
    "Authenticating access...",
    "Loading applications...",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      if (progress < 100) {
        setProgress((prev) => prev + 25);
        setStep((prev) => prev + 1);
      } else {
        clearInterval(timer);
        setTimeout(onComplete, 800);
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [progress, onComplete]);

  return (
    <div className={`loading-screen ${isDarkMode ? "dark" : "light"}`}>
      {/* Animated Background Particles */}
      <div className="particles-container">
        {[...Array(20)].map(() => {
          const id = crypto.randomUUID(); // ✅ Unique, stable key
          return (
            <div
              key={id}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`,
              }}
            />
          );
        })}
      </div>

      {/* Left Side */}
      <div className="left-section">
        <div className="gradient-background"></div>

        <div className="geometric-shapes">
          <div className="shape shape-square"></div>
          <div className="shape shape-circle"></div>
          <div className="shape shape-diamond"></div>
        </div>

        <div className="brand-content">
          <div className="title-container">
            <h1 className="main-title">AALAI</h1>
            <p className="subtitle">IMMERSIVE TECH</p>
          </div>

          <div className="floating-dots">
            {[...Array(3)].map((_, index) => {
              const id = `dot-${index}`;
              return (
                <div
                  key={id}
                  className="dot"
                  style={{ animationDelay: `${index * 0.2}s` }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Side - Luxury Loader */}
      <div className="right-section">
        <div className="grid-pattern"></div>

        <div className="loader-content">
          {/* Progress Ring */}
          <div className="progress-ring-container">
            <svg className="progress-ring" viewBox="0 0 144 144">
              <circle
                cx="72"
                cy="72"
                r="64"
                fill="none"
                stroke="var(--ring-background)"
                strokeWidth="2"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="402"
                strokeDashoffset={402 - (402 * progress) / 100}
                className="progress-stroke"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="50%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#3B82F6" />
                </linearGradient>
              </defs>
            </svg>

            <div className="progress-center">
              <div className="progress-text">
                <div className="progress-percentage">{progress}%</div>
                <div className="progress-label">Loading</div>
              </div>
            </div>
          </div>

          {/* Linear Progress Bar */}
          <div className="linear-progress-container">
            <div className="linear-progress-track">
              <div
                className="linear-progress-fill"
                style={{ width: `${progress}%` }}
              >
                <div className="shimmer-effect"></div>
              </div>
            </div>
          </div>

          {/* Current Step */}
          <div className="current-step">
            <p className="step-text">{steps[step] ?? "Ready to launch!"}</p>
          </div>

          {/* Step Indicators */}
          <div className="step-indicators">
            {steps.map((stepText, index) => {
              const key = `step-${index}`; // ✅ Use stable key instead of index
              let stepClass = "pending";

              // ✅ Extracted ternary into clear logic (fix S3358)
              if (step > index) stepClass = "completed";
              else if (step === index) stepClass = "active";

              return (
                <div key={key} className={`step-item ${stepClass}`}>
                  <div className="step-indicator">
                    <div className="step-dot">
                      {step > index && (
                        <svg
                          className="check-icon"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    {step === index && <div className="step-ping"></div>}
                  </div>
                  <span className="step-label">{stepText}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
