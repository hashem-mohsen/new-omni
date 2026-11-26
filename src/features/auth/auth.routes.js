// Auth screen paths (GAP-010) – used by App.jsx, the guards and the screens
export const AUTH_ROUTES = {
  entry: '/sign-up', // email first (N)
  signIn: '/sign-in', // S
  createAccount: '/create-account', // J
  forgotPassword: '/forgot-password', // R1–R2
  resetPassword: '/recovery-user', // R3–R6 – the email link is /recovery-user/<token>
}

// Where a signed-in user lands
export const HOME_ROUTE = '/dashboard'
