import React from "react";
import { Link } from "react-router-dom";
import bgGif from "../utils/bg.gif"; // <-- Adjust path if needed

const NotFoundPage: React.FC = () => {
  return (
    <section className="flex flex-col items-center justify-center min-h-screen bg-white font-[Poppins]">
      {/* Animated Background */}
      <div
        className="w-full h-96 bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${bgGif})` }}
      >
        <h1 className="text-8xl text-center font-bold">404</h1>
      </div>

      {/* Content */}
      <div className="text-center -mt-12">
        <h3 className="text-4xl font-semibold mb-2">
          Looks Like You're Lost
        </h3>
        <p className="text-lg text-gray-600 mb-6">
          The page you are looking for is not available.
        </p>

        <Link
          to="/login"
          className="px-6 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 transition"
        >
          Go to Home
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
