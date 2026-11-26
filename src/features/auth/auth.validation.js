// =============================================================
// Auth form rules – each returns an "auth.errors.*" key, or null if valid
// (Figma shows the errors after submit; the backend asks for 6+ characters)
// =============================================================
import { isValidPhoneNumber } from 'react-phone-number-input/input'

export const PASSWORD_MIN_LENGTH = 6

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(email) {
  if (!email.trim()) return 'emailRequired'
  return EMAIL_PATTERN.test(email.trim()) ? null : 'emailInvalid'
}

// `requiredKey` differs per screen: "Enter your password" vs "Create a password…"
export function validateNewPassword(password, requiredKey = 'passwordCreate') {
  if (!password) return requiredKey
  return password.length >= PASSWORD_MIN_LENGTH ? null : 'passwordTooShort'
}

export function validateMobile(mobile) {
  if (!mobile) return 'mobileRequired'
  return isValidPhoneNumber(mobile) ? null : 'mobileInvalid'
}

// Errors object without the valid fields: { email: 'emailInvalid' } / {}
export function collectErrors(fields) {
  return Object.fromEntries(Object.entries(fields).filter(([, error]) => error))
}
