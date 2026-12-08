import type { RootState } from '@/store'
import { version } from '@/markdown/terms/version'
import {
  CookieAndTermType,
  cookiesAndTermsInitialState,
  cookiesAndTermsSlice,
  hasAcceptedTerms,
  hasConsentFor,
  saveCookieAndTermConsent,
} from '../cookiesAndTermsSlice'

const toState = (cookies: typeof cookiesAndTermsInitialState) =>
  ({ [cookiesAndTermsSlice.name]: cookies } as unknown as RootState)

describe('cookiesAndTermsSlice', () => {
  it('has no consent initially', () => {
    const state = toState(cookiesAndTermsInitialState)
    expect(hasAcceptedTerms(state)).toBe(false)
    expect(hasConsentFor(state, CookieAndTermType.ANALYTICS)).toBe(false)
  })

  it('stores the consent for the current terms version', () => {
    const cookies = cookiesAndTermsSlice.reducer(
      cookiesAndTermsInitialState,
      saveCookieAndTermConsent({ terms: true, necessary: true, analytics: true, termsVersion: version }),
    )
    const state = toState(cookies)

    expect(hasAcceptedTerms(state)).toBe(true)
    expect(hasConsentFor(state, CookieAndTermType.ANALYTICS)).toBe(true)
  })

  it('ignores the consent given for an outdated terms version', () => {
    const state = toState({ terms: true, necessary: true, analytics: true, termsVersion: '0.0' })

    expect(hasAcceptedTerms(state)).toBe(false)
    expect(hasConsentFor(state, CookieAndTermType.ANALYTICS)).toBe(false)
  })
})
