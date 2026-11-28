import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Auth
import Landing from '../pages/Landing';
import SignIn from '../pages/auth/SignIn';
import SignUp from '../pages/auth/SignUp';
import VerifyOtp from '../pages/auth/VerifyOtp';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Jobs
import BrowseJobs from '../pages/jobs/BrowseJobs';
import JobDetail from '../pages/jobs/JobDetail';
import PostJob from '../pages/jobs/PostJob';
import ManageJobs from '../pages/jobs/ManageJobs';
import JobApplicants from '../pages/jobs/JobApplicants';
import EditJob from '../pages/jobs/EditJob';

// Dashboard
import JobseekerDashboard from '../pages/dashboard/JobseekerDashboard';
import EmployerDashboard from '../pages/dashboard/EmployerDashboard';
import MyApplications from '../pages/dashboard/MyApplications';

// Profile
import ProfileSettings from '../pages/profile/ProfileSettings';
import PublicProfile from '../pages/profile/PublicProfile';
import CandidateProfile from '../pages/profile/CandidateProfile';

// Billing + vendor
import EmployerPricing from '../pages/billing/EmployerPricing';
import BillingCallback from '../pages/billing/BillingCallback';
import VendorLogin from '../pages/vendor/VendorLogin';
import VendorDashboard from '../pages/vendor/VendorDashboard';
import VendorRoute from './VendorRoute';

// Chat
import ChatPage from '../pages/chat/ChatPage';

// Error
import NotFound from '../pages/NotFound';

// Layout + guards
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';
import RoleRoute from './RoleRoute';
import PageTransition from '../components/motion/PageTransition';
import About from '../pages/About';
import Privacy from '../pages/privacy';
import FAQ from '../pages/FAQ';
import Contact from '../pages/contact';

// Wrap an authenticated page inside the dashboard shell (left sidebar + main).
const AppShell = ({ role, children }) => (
  <ProtectedRoute requiredRole={role}>{children}</ProtectedRoute>
);

const AppRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public: landing (blocked while authenticated) */}
        <Route path="/" element={
          <GuestRoute>
            <PageTransition><Landing /></PageTransition>
          </GuestRoute>
        } />
        <Route path='/about' 
        element={
          <GuestRoute>
             <PageTransition><About/></PageTransition>
          </GuestRoute>
        }
        />
        <Route path='/privacy' 
        element={
          <GuestRoute>
             <PageTransition><Privacy/></PageTransition>
          </GuestRoute>
        }
        />
        <Route path='/faq' 
        element={
          <GuestRoute>
             <PageTransition><FAQ/></PageTransition>
          </GuestRoute>
        }
        />
        {/* Old bookmarks/links to the removed Terms page */}
        <Route path='/terms' element={<Navigate to='/faq' replace />} />
        <Route path='/contact' 
        element={
          <GuestRoute>
             <PageTransition><Contact/></PageTransition>
          </GuestRoute>
        }
        />
          
        

        {/* Auth (blocked while authenticated) */}
        <Route path="/auth/signin" element={<GuestRoute><PageTransition><SignIn /></PageTransition></GuestRoute>} />
        <Route path="/auth/signup" element={<GuestRoute><PageTransition><SignUp /></PageTransition></GuestRoute>} />
        <Route path="/auth/verify" element={<GuestRoute><PageTransition><VerifyOtp /></PageTransition></GuestRoute>} />
        <Route path="/auth/forgot-password" element={<GuestRoute><PageTransition><ForgotPassword /></PageTransition></GuestRoute>} />

        {/* Vendor (recruiter agency) sign-in */}
        <Route path="/vendor/login" element={<GuestRoute><PageTransition><VendorLogin /></PageTransition></GuestRoute>} />

        {/* Authenticated app shell */}
        <Route path="/dashboard" element={<AppShell><JobseekerDashboard /></AppShell>} />
        <Route path="/dashboard/applications" element={<AppShell><MyApplications /></AppShell>} />
        <Route path="/dashboard/employer" element={<AppShell role="employer"><EmployerDashboard /></AppShell>} />
        <Route path="/profile/settings" element={<AppShell><ProfileSettings /></AppShell>} />
        <Route path="/profile/:userId" element={<AppShell><PublicProfile /></AppShell>} />
        <Route path="/jobs" element={<AppShell><BrowseJobs /></AppShell>} />
        <Route path="/jobs/:jobId" element={<AppShell><JobDetail /></AppShell>} />
        <Route path="/chat" element={<AppShell><ChatPage /></AppShell>} />

        {/* Employer-only job management */}
        <Route path="/jobs/post" element={<RoleRoute><PostJob /></RoleRoute>} />
        <Route path="/jobs/manage" element={<RoleRoute><ManageJobs /></RoleRoute>} />
        <Route path="/jobs/:jobId/edit" element={<RoleRoute><EditJob /></RoleRoute>} />
        <Route path="/jobs/:jobId/applicants" element={<RoleRoute><JobApplicants /></RoleRoute>} />
        {/* Employer's detailed view of an applicant — linked from JobApplicants */}
        <Route path="/candidate/:userId" element={<RoleRoute><CandidateProfile /></RoleRoute>} />

        {/* Employer billing */}
        <Route path="/billing/pricing" element={<RoleRoute><EmployerPricing /></RoleRoute>} />
        <Route path="/billing/callback" element={<RoleRoute><BillingCallback /></RoleRoute>} />

        {/* Vendor portal */}
        <Route path="/vendor" element={<VendorRoute><VendorDashboard /></VendorRoute>} />

        {/* 404 */}
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;