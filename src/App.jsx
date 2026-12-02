/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

/* LANDING PAGES */
import LoadingScreen from "./pages/LandingPage/components/LoadingScreen";
import LandingPage from "./pages/LandingPage/LandingPage";
import FindJobs from "./pages/LandingPage/components/FindJobs";
import FindJobDetails from "./pages/LandingPage/components/FindJobDetails";
import AllCompanies from "./pages/LandingPage/components/AllCompanies";
import AllIndustries from "./pages/LandingPage/components/AllIndustries";
import IndustryCompanies from "./pages/LandingPage/components/IndustryCompanies";
import IndustryPage from "./pages/LandingPage/components/IndustryPage";

/* AUTH */
import SignUp from "./pages/Auth/SignUp";
import Login from "./pages/Auth/Login";
import OAuthSuccess from "./pages/Auth/OAuthSuccess";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";

/* JOB SEEKER */
import JobSeekerDashboard from "./pages/JobSeeker/JobSeekerDashboard";
import AppliedJobs from "./pages/JobSeeker/AppliedJobs";
import JobDetails from "./pages/JobSeeker/JobDetails";
import SavedJobs from "./components/ProfilePage/SavedJobs";
import Profile from "./components/ProfilePage/UserProfile";

/* EMPLOYER */
import EmployerDashboard from "./pages/Employer/EmployerDashboard";

/* RECRUITER */
import JobPostingForm from "./pages/recruiter/JobPostingForm";
import ManageJobs from "./pages/recruiter/ManageJobs";
import EditJob from "./pages/recruiter/EditJob";
import ApplicationViewer from "./pages/recruiter/ApplicantsView";
import AllApplicants from "./pages/recruiter/AllApplicants";
import RegisterStep1 from "./pages/recruiter/RegisterStep1";
import RegisterStep2 from "./pages/recruiter/RegisterStep2";
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import RecruiterLogin from "./pages/recruiter/RecruiterLogin";
import RecruiterProfile from "./pages/recruiter/RecruiterProfile";
import RecruiterSubscriptionPage from "./pages/recruiter/components/SubscriptionPage";
import RecruiterBillingDashboard from "./pages/recruiter/components/RecruiterBillingDashboard";
import PaymentSuccess from "./pages/recruiter/components/PaymentSuccess";
import ScheduleInterview from "./pages/recruiter/ScheduleInterview";
import InterviewList from "./pages/recruiter/InterviewList";
import InterviewDetails from "./pages/recruiter/InterviewDetails";

/* RESUME BUILDER */
import ResumeDashboard from "./pages/ResumeBuilder/ResumeDashboard";
import TemplateSelection from "./pages/ResumeBuilder/TemplateSelection";
import ResumeEditor from "./pages/ResumeBuilder/ResumeEditor";

/* ADMIN */
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRecruiters from "./pages/admin/AdminRecruiters";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminPayments from "./pages/admin/AdminPayments";

/* ROUTE PROTECTION */
import ProtectedRoute from "./routes/ProtectedRoute";

const App = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hasSeenLoader = sessionStorage.getItem("hasSeenLoader");
    if (hasSeenLoader === "true") {
      setLoading(false);
    }
  }, []);

  const handleFinish = () => {
    sessionStorage.setItem("hasSeenLoader", "true");
    setLoading(false);
  };

  if (loading) {
    return <LoadingScreen onFinish={handleFinish} />;
  }

  return (
    <>
      <Routes>
        {/* ================= PUBLIC ROUTES ================= */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* ================= JOB SEARCH ================= */}
        <Route path="/find-jobs" element={<FindJobs />} />
        <Route path="/find-job/:id" element={<FindJobDetails />} />
        <Route path="/companies" element={<AllCompanies />} />

        {/* ================= INDUSTRIES ================= */}
        <Route path="/industries" element={<AllIndustries />} />
        <Route path="/industry/:industry" element={<IndustryPage />} />
        <Route
          path="/industries/:industryName"
          element={<IndustryCompanies />}
        />

        {/* ================= RESUME BUILDER ================= */}
        <Route path="/resume-builder" element={<ResumeDashboard />} />
        <Route
          path="/resume-builder/templates"
          element={<TemplateSelection />}
        />
        <Route
          path="/resume-builder/edit/:resumeId"
          element={<ResumeEditor />}
        />

        {/* ================= ADMIN ================= */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/recruiters" element={<AdminRecruiters />} />
        <Route path="/admin/jobs" element={<AdminJobs />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
        <Route path="/admin/payments" element={<AdminPayments />} />

        {/* ================= JOB SEEKER PROTECTED ================= */}
        <Route element={<ProtectedRoute requireRole="jobseeker" />}>
          <Route
            path="/jobseeker/dashboard"
            element={<JobSeekerDashboard />}
          />
          <Route path="/applied-jobs" element={<AppliedJobs />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/saved-jobs" element={<SavedJobs />} />
          <Route path="/job/:id" element={<JobDetails />} />
        </Route>

        {/* ================= EMPLOYER PROTECTED ================= */}
        <Route element={<ProtectedRoute requireRole="employer" />}>
          <Route path="/employer/dashboard" element={<EmployerDashboard />} />
          <Route path="/employer/manage-jobs" element={<ManageJobs />} />
        </Route>

        {/* ================= RECRUITER PUBLIC ================= */}
        <Route path="/recruiter/login" element={<RecruiterLogin />} />
        <Route path="/recruiter/register" element={<RegisterStep1 />} />
        <Route path="/recruiter/register-step2" element={<RegisterStep2 />} />

        {/* ================= RECRUITER PROTECTED ================= */}
        <Route element={<ProtectedRoute requireRole="recruiter" />}>
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/recruiter/profile" element={<RecruiterProfile />} />
          <Route
            path="/recruiter/subscriptions"
            element={<RecruiterSubscriptionPage />}
          />
          <Route
            path="/recruiter/billing"
            element={<RecruiterBillingDashboard />}
          />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/post-job" element={<JobPostingForm />} />
          <Route path="/edit-job/:id" element={<EditJob />} />
          <Route path="/manage-jobs" element={<ManageJobs />} />
          <Route path="/applicants/:jobId" element={<ApplicationViewer />} />
          <Route path="/applicants/:jobId/all" element={<AllApplicants />} />
          <Route path="/recruiter/schedule-interview" element={<ScheduleInterview />} />
          <Route path="/recruiter/interviews" element={<InterviewList />} />
          <Route path="/recruiter/interviews/:id" element={<InterviewDetails />} />
          <Route path="/recruiter/interviews/edit/:id" element={<ScheduleInterview />} />
        </Route>

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontSize: "13px",
            background: "var(--portal-panel)",
            color: "var(--portal-foreground)",
            border: "1px solid rgba(183,179,188,0.28)",
          },
        }}
      />
    </>
  );
};

export default App;