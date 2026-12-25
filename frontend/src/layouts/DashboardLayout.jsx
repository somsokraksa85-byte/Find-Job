import React from "react";
import AdminLayout from "./AdminLayout";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const { user } = useAuth();
  const role = user?.role || "seeker";

  return <AdminLayout role={role} />;
};

export default DashboardLayout;
