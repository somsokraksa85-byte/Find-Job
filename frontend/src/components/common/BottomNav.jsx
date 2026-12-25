import React from "react";
import { Bookmark, Briefcase, FileText, MessageSquare, UserCircle } from "lucide-react";
import AppTabBar from "./AppTabBar";

// Seeker tabs
const BottomNav = ({ unreadMessages = 0 }) => (
  <AppTabBar
    tabs={[
      { to: "/jobs", label: "ការងារ", icon: Briefcase },
      { to: "/seeker/saved-jobs", label: "រក្សាទុក", icon: Bookmark },
      { to: "/seeker/messages", label: "សារ", icon: MessageSquare, badge: unreadMessages },
      { to: "/seeker/applications", label: "ពាក្យសុំ", icon: FileText },
      { to: "/seeker/settings", label: "គណនី", icon: UserCircle },
    ]}
  />
);

export default BottomNav;
