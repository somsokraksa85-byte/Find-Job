import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import Loading from "./Loading";
import Logo from "./Logo";
import Mascot from "./Mascot";

export const MAINTENANCE_TEXT = "សូមត្រឡប់មកវិញបន្តិចទៀត។ សូមអភ័យទោសចំពោះការរំខាន!";

/** While maintenance mode is on, only admins (and the login page) get through */
const MaintenanceGate = ({ children }) => {
  const { user, loading } = useAuth();
  const { maintenance_mode: closed, contact_email: email, maintenance_message: message } = useSettings();
  const { pathname } = useLocation();

  if (!closed || user?.role === "admin" || pathname === "/login") return children;
  if (loading) return <Loading />;

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center text-center p-6">
      <Logo className="h-10 mb-10" />
      <Mascot mood="sleepy" className="w-40 h-40" />
      <h1 className="mt-6 text-2xl font-bold text-slate-900">យើងកំពុងថែទាំគេហទំព័រ</h1>
      <p className="mt-2 text-slate-500 max-w-md leading-relaxed">
        {message || MAINTENANCE_TEXT}
      </p>
      {email && (
        <a href={`mailto:${email}`} className="mt-4 font-semibold text-blue-600 hover:underline">
          {email}
        </a>
      )}
      <Link to="/login" className="mt-10 text-sm text-slate-500 hover:underline">
        ចូលសម្រាប់អ្នកគ្រប់គ្រង
      </Link>
    </main>
  );
};

export default MaintenanceGate;
