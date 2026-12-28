import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ================================================================
// ============ LAYOUTS ============
// ================================================================
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

// ================================================================
// ============ PUBLIC PAGES ============
// ================================================================
import Home from "../pages/Home";
import Jobs from "../pages/Jobs";
import JobDetails from "../pages/JobDetails";
import Companies from "../pages/Companies";
import CompanyDetails from "../pages/CompanyDetails";
import Articles from "../pages/Articles";
import ArticleDetails from "../pages/ArticleDetails";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Terms from "../pages/Terms";
import Privacy from "../pages/Privacy";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import Loading from "../components/common/Loading";

// Account pages are downloaded only when someone opens them
const SeekerProfile = lazy(() => import("../pages/seeker/Profile"));
const SeekerResume = lazy(() => import("../pages/seeker/Resume"));
const SeekerApplications = lazy(() => import("../pages/seeker/Applications"));
const SeekerSavedJobs = lazy(() => import("../pages/seeker/SavedJobs"));
const SeekerMessages = lazy(() => import("../pages/seeker/Messages"));
const SeekerSettings = lazy(() => import("../pages/seeker/Settings"));
const EmployerDashboard = lazy(() => import("../pages/employer/Dashboard"));
const EmployerCompanyProfile = lazy(() => import("../pages/employer/CompanyProfile"));
const EmployerPostJob = lazy(() => import("../pages/employer/PostJob"));
const EmployerMyJobs = lazy(() => import("../pages/employer/MyJobs"));
const EmployerApplications = lazy(() => import("../pages/employer/Applications"));
const EmployerMessages = lazy(() => import("../pages/employer/Messages"));
const EmployerReviews = lazy(() => import("../pages/employer/Reviews"));
const EmployerSettings = lazy(() => import("../pages/employer/Settings"));
const AdminDashboard = lazy(() => import("../pages/admin/Dashboard"));
const AdminJobs = lazy(() => import("../pages/admin/Jobs"));
const AdminUsers = lazy(() => import("../pages/admin/Users"));
const AdminCompanies = lazy(() => import("../pages/admin/Companies"));
const AdminReports = lazy(() => import("../pages/admin/Reports"));
const AdminApplications = lazy(() => import("../pages/admin/Applications"));
const AdminCatalog = lazy(() => import("../pages/admin/Catalog"));
const AdminContactMessages = lazy(() => import("../pages/admin/ContactMessages"));
const AdminReviews = lazy(() => import("../pages/admin/Reviews"));
const AdminArticles = lazy(() => import("../pages/admin/Articles"));
const AdminArticleEditor = lazy(() => import("../pages/admin/ArticleEditor"));
const AdminSettings = lazy(() => import("../pages/admin/Settings"));

// ================================================================
// ============ PROTECTED ROUTE COMPONENT ============
// ================================================================
const ProtectedRoute = ({ children, roles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Show loading state
  if (loading) {
    return <Loading />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    );
  }

  // Check role if roles are specified
  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// ================================================================
// ============ ROLE-BASED REDIRECT ============
// ================================================================
const RoleRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "admin":
      return <Navigate to="/admin" replace />;
    case "employer":
      return <Navigate to="/employer" replace />;
    case "seeker":
      return <Navigate to="/" replace />;
    default:
      return <Navigate to="/" replace />;
  }
};

// ================================================================
// ============ MAIN ROUTES COMPONENT ============
// ================================================================
const AppRoutes = () => {
  return (
    <Suspense fallback={<Loading />}>
    <Routes>
      {/* ============================================================
          PUBLIC ROUTES
          ============================================================ */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetails />} />
        <Route path="tips" element={<Articles />} />
        <Route path="tips/:id" element={<ArticleDetails />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />

        {/* The chat fills the whole screen, so it has no margins */}
        <Route
          path="seeker/messages"
          element={
            <ProtectedRoute roles={["seeker"]}>
              <SeekerMessages />
            </ProtectedRoute>
          }
        />
        {/* Seekers use the website itself: there is no dashboard */}
        <Route
          path="seeker"
          element={
            <ProtectedRoute roles={["seeker"]}>
              <div className="page-width py-5 md:py-10">
                <Outlet />
              </div>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/" replace />} />
          <Route path="profile" element={<SeekerProfile />} />
          <Route path="resume" element={<SeekerResume />} />
          <Route path="applications" element={<SeekerApplications />} />
          <Route path="saved-jobs" element={<SeekerSavedJobs />} />
          <Route path="settings" element={<SeekerSettings />} />
        </Route>
      </Route>

      {/* ============================================================
          AUTH ROUTES
          ============================================================ */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route
          path="verify-email/:id/:hash"
          element={<div className="text-center p-8">Email Verification Processed</div>}
        />
      </Route>

      {/* ============================================================
          EMPLOYER ROUTES (Role: employer)
          ============================================================ */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute roles={["employer"]}>
            <DashboardLayout role="employer" />
          </ProtectedRoute>
        }
      >
        <Route index element={<EmployerDashboard />} />
        <Route path="company" element={<EmployerCompanyProfile />} />
        <Route path="post-job" element={<EmployerPostJob />} />
        <Route path="jobs" element={<EmployerMyJobs />} />
        <Route path="jobs/:id/edit" element={<EmployerPostJob />} />
        <Route path="applications" element={<EmployerApplications />} />
        <Route path="messages" element={<EmployerMessages />} />
        <Route path="reviews" element={<EmployerReviews />} />
        <Route path="settings" element={<EmployerSettings />} />
      </Route>

      {/* ============================================================
          ADMIN ROUTES (Role: admin)
          ============================================================ */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <DashboardLayout role="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="companies" element={<AdminCompanies />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="catalog" element={<AdminCatalog />} />
        <Route path="messages" element={<AdminContactMessages />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="articles/new" element={<AdminArticleEditor />} />
        <Route path="articles/:id" element={<AdminArticleEditor />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* ============================================================
          REDIRECTS
          ============================================================ */}
      <Route path="/dashboard" element={<RoleRedirect />} />

      {/* ============================================================
          404 NOT FOUND
          ============================================================ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
};

export default AppRoutes;
