import React from "react";
import { Outlet, Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Logo from "../components/common/Logo";

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">

      {/* Decorative Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200/30 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-100/20 rounded-full blur-3xl"></div>

        {/* Floating particles */}
        <div
          className="absolute top-20 left-10 w-2 h-2 bg-blue-400 rounded-full animate-float"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="absolute top-40 right-20 w-3 h-3 bg-indigo-400 rounded-full animate-float"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-40 left-20 w-2 h-2 bg-purple-400 rounded-full animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute top-60 right-40 w-2 h-2 bg-blue-400 rounded-full animate-float"
          style={{ animationDelay: "0.5s" }}
        />
      </div>

      <div className="relative w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <Logo className="h-14" />
          </Link>
          <p className="text-gray-500 text-sm mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            ស្វែងរកការងារក្នុងក្ដីស្រមៃរបស់អ្នក
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          </p>
        </div>

        {/* Auth Card */}
        <div>
          <Outlet />
        </div>

        {/* Footer Links */}
        <div className="text-center mt-6">
          <p className="text-xs text-gray-400">
            ដោយបន្តទៅមុខ អ្នកយល់ព្រមជាមួយ{" "}
            <Link
              to="/terms"
              className="text-blue-600 hover:text-blue-700 hover:underline transition-colors"
            >
              លក្ខខណ្ឌសេវាកម្ម
            </Link>{" "}
            និង{" "}
            <Link
              to="/privacy"
              className="text-blue-600 hover:text-blue-700 hover:underline transition-colors"
            >
              គោលការណ៍ឯកជនភាព
            </Link>{" "}
            របស់យើង
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-20px) scale(1.2); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AuthLayout;
