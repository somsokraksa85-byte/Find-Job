import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useUnreadMessages } from "../hooks/useUnreadMessages";
import AnnouncementBar, { useAnnouncement } from "../components/common/AnnouncementBar";
import Navbar from "../components/common/Navbar";
import BottomNav from "../components/common/BottomNav";
import Footer from "../components/common/Footer";

const MainLayout = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isSeeker = user?.role === "seeker";
  const isMessages = pathname.startsWith("/seeker/messages");
  // The job page shows its own apply / message bar in place of the tabs
  const isJobPage = /^\/jobs\/\d+/.test(pathname);
  const unreadMessages = useUnreadMessages(isSeeker);

  const announcement = useAnnouncement();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#f8fafc] text-slate-800 relative selection:bg-blue-600 selection:text-white pt-(--bar) ${
        announcement.shown ? "[--bar:3.5rem] md:[--bar:2.75rem]" : "[--bar:0px]"
      }`}
    >
      {announcement.shown && <AnnouncementBar {...announcement} />}
      <Navbar unreadMessages={unreadMessages} />

      <main
        className={`flex-grow pt-16 md:pt-20 ${
          isSeeker || isJobPage ? "pb-20 md:pb-0" : ""
        }`}
      >
        <Outlet />
      </main>

      {!isMessages && (
        <div className={isSeeker ? "hidden md:block" : ""}>
          <Footer />
        </div>
      )}

      {isSeeker && !isJobPage && <BottomNav unreadMessages={unreadMessages} />}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.25s ease-out;
        }
      `}</style>
    </div>
  );
};

export default MainLayout;
