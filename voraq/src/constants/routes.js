export const ROUTES = {
  HOME: '/',
  AUTH: {
    SIGNIN: '/auth/signin',
    SIGNUP: '/auth/signup',
    VERIFY: '/auth/verify',
  },
  JOBS: {
    DETAIL: '/jobs/:id',
  },
  DASHBOARD: {
    HOME: '/dashboard',
    APPLICATIONS: '/dashboard/applications',
    SAVED: '/dashboard/saved',
  },
  PROFILE: {
    SETTINGS: '/profile/settings',
  },
  PUBLIC: {
    ABOUT: '/about',
    PRIVACY: '/privacy',
    FAQ: '/faq',
    CONTACT: '/contact',
  },
};

export default ROUTES;