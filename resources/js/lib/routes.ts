/**
 * Route helpers for navigation
 * These return route paths for use with React Router and Link components
 */

export const routes = {
  // Auth routes
  login: () => '/login',
  register: () => '/register',
  logout: () => '/login', // logout redirects to login
  forgotPassword: () => '/forgot-password',
  resetPassword: () => '/reset-password',
  verifyEmail: () => '/verify-email',
  twoFactorChallenge: () => '/two-factor-challenge',
  
  // App routes
  dashboard: () => '/dashboard',
  home: () => '/dashboard',
  assessments: () => '/assessments',
  quizzes: () => '/quizzes',
  finance: () => '/finance',
  attendance: () => '/attendance',
  admin: () => '/admin',
  
  // Settings routes
  settings: () => '/settings',
  profile: () => '/settings/profile',
  password: () => '/settings/password',
  twoFactor: () => '/settings/two-factor',
  appearance: () => '/settings/appearance',
};

// Export individual functions for backward compatibility
export const login = routes.login;
export const register = routes.register;
export const logout = routes.logout;
export const dashboard = routes.dashboard;
export const home = routes.home;
export const assessments = routes.assessments;
export const quizzes = routes.quizzes;
export const finance = routes.finance;
export const attendance = routes.attendance;
export const admin = routes.admin;
