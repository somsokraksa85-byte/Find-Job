import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// Opens the chat with the person who posted the job
const MessageEmployerButton = ({ job, className = "", label = "ផ្ញើសារទៅនិយោជក" }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const employerId = job?.company?.user_id;

  if (!employerId || (isAuthenticated && user?.role !== "seeker")) return null;

  const handleClick = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    navigate(`/seeker/messages?to=${employerId}`, {
      state: {
        name: job.company.name,
        logo: job.company.logo_url || null,
        jobTitle: job.title,
      },
    });
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      <MessageSquare className="w-4 h-4 shrink-0" />
      {label}
    </button>
  );
};

export default MessageEmployerButton;
