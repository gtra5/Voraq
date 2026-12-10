import { Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// The landing page is what most visitors see first, so it ships with the main file.
import Landing from '../pages/Landing';

// Every other page is downloaded only when someone opens it. Before, all of them (plus the phone-number
// and flag libraries, about a third of the app) were bundled into one 1.1 MB file that every visitor had to
// download and process before seeing anything.
import { lazyPage, prefetchPages } from './lazyPage';

// Auth
const importSignIn = () => import('../pages/auth/SignIn');
const importSignUp = () => import('../pages/auth/SignUp');
const SignIn = lazyPage(importSignIn);
const SignUp = lazyPage(importSignUp);
const VerifyOtp = lazyPage(() => import('../pages/auth/VerifyOtp'));
const ForgotPassword = lazyPage(() => import('../pages/auth/ForgotPassword'));

// Jobs
const importBrowseJobs = () => import('../pages/jobs/BrowseJobs');
const BrowseJobs = lazyPage(importBrowseJobs);
const JobDetail = lazyPage(() => import('../pages/jobs/JobDetail'));
const PostJob = lazyPage(() => import('../pages/jobs/PostJob'));
const ManageJobs = lazyPage(() => import('../pages/jobs/ManageJobs'));
const JobApplicants = lazyPage(() => import('../pages/jobs/JobApplicants'));
const EditJob = lazyPage(() => import('../pages/jobs/EditJob'));

// Dashboard
const JobseekerDashboard = lazyPage(() => import('../pages/dashboard/JobseekerDashboard'));
const EmployerDashboard = lazyPage(() => import('../pages/dashboard/EmployerDashboard'));
const importMyApplications = () => import('../pages/dashboard/MyApplications');
const MyApplications = lazyPage(importMyApplications);

// Profile
const ProfileSettings = lazyPage(() => import('../pages/profile/ProfileSettings'));
const PublicProfile = lazyPage(() => import('../pages/profile/PublicProfile'));
const CandidateProfile = lazyPage(() => import('../pages/profile/CandidateProfile'));

// Billing + vendor
const EmployerPricing = lazyPage(() => import('../pages/billing/EmployerPricing'));
const BillingCallback = lazyPage(() => import('../pages/billing/BillingCallback'));
const VendorLogin = lazyPage(() => import('../pages/vendor/VendorLogin'));
const VendorDashboard = lazyPage(() => import('../pages/vendor/VendorDashboard'));

// Chat
const ChatPage = lazyPage(() => import('../pages/chat/ChatPage'));

// Info pages + error
const NotFound = lazyPage(() => import('../pages/NotFound'));
const About = lazyPage(() => import('../pages/About'));
const Privacy = lazyPage(() => import('../pages/privacy'));
const FAQ = lazyPage(() => import('../pages/FAQ'));
const Contact = lazyPage(() => import('../pages/contact'));

// Layout + guards (small, needed immediately)
import VendorRoute from './VendorRoute';
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';
import RoleRoute from './RoleRoute';
import PageTransition from '../components/motion/PageTransition';
import RouteFallback from '../components/ui/RouteFallback';
import { useAuth } from '../hooks/useAuth';

// Wrap an authenticated page inside the dashboard shell (left sidebar + main).
const AppShell = ({ role, children }) => (
  <ProtectedRoute requiredRole={role}>{children}</ProtectedRoute>
);

const AppRoutes = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // Once the browser is idle, download the pages this visitor will most likely open next.
  useEffect(() => {
    if (isAuthenticated) prefetchPages(importBrowseJobs, importMyApplications);
    else prefetchPages(importSignIn, importSignUp);
  }, [isAuthenticated]);

  return (
    <Suspense fallback={<RouteFallback />}>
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
    </Suspense>
  );
};

export default AppRoutes;