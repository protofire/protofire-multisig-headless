/**
 * Google Analytics (gtag.js) helpers.
 *
 * gtag.js is only loaded after the user consents to analytics cookies (see Analytics.tsx).
 * Page locations are sent without the query string: Smart Links carry the encoded transaction and its
 * signatures in `?tx=`, and custom network links can carry RPC URLs with API keys.
 */
import Cookies from 'js-cookie'
import { GA_COOKIE_EXPIRES_SECONDS, GA_TRACKING_ID, IS_PRODUCTION } from '@/config/constants'
import packageJson from '../../../package.json'

export enum DeviceType {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet',
}

export enum AnalyticsUserProperties {
  WALLET_LABEL = 'walletLabel',
  WALLET_ADDRESS = 'walletAddress',
}

const commonEventParams = {
  appVersion: packageJson.version,
  chainId: '',
  deviceType: DeviceType.DESKTOP,
  safeAddress: '',
}

let isInitialized = false

const getDisableFlag = () => `ga-disable-${GA_TRACKING_ID}`

// gtag.js only processes `arguments` objects pushed to the dataLayer, not plain arrays
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || []
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments)
}

export const isGaConfigured = (): boolean => Boolean(GA_TRACKING_ID)

/**
 * Queues the gtag configuration. Must run before the gtag.js script is loaded.
 */
export const gtmInit = (): void => {
  if (!isGaConfigured()) return
  ;(window as unknown as Record<string, unknown>)[getDisableFlag()] = false

  if (isInitialized) {
    gtmEnableCookies()
    return
  }
  isInitialized = true

  window.gtag = gtag
  gtag('js', new Date())
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
    functionality_storage: 'granted',
    personalization_storage: 'denied',
    security_storage: 'granted',
  })
  gtag('set', { cookie_expires: GA_COOKIE_EXPIRES_SECONDS })
  // Page views are sent manually on route changes
  gtag('config', GA_TRACKING_ID, { send_page_view: false, debug_mode: !IS_PRODUCTION })
}

export const gtmEnableCookies = (): void => {
  window.gtag?.('consent', 'update', { analytics_storage: 'granted' })
}

/**
 * Stops all tracking and removes the GA cookies after the user revokes consent.
 */
export const gtmDisableCookies = (): void => {
  if (!isGaConfigured()) return
  ;(window as unknown as Record<string, unknown>)[getDisableFlag()] = true
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' })

  const GA_COOKIE_LIST = ['_ga', '_gat', '_gid']
  const GA_PREFIX = '_ga_'
  const allCookies = document.cookie.split(';').map((cookie) => cookie.split('=')[0].trim())
  const gaCookies = allCookies.filter((cookie) => cookie.startsWith(GA_PREFIX))
  const domains = [undefined, location.hostname, `.${location.hostname.split('.').slice(-2).join('.')}`]

  GA_COOKIE_LIST.concat(gaCookies).forEach((cookie) => {
    domains.forEach((domain) => Cookies.remove(cookie, { path: '/', ...(domain ? { domain } : {}) }))
  })
}

export const gtmSetChainId = (chainId: string): void => {
  commonEventParams.chainId = chainId
}

export const gtmSetDeviceType = (type: DeviceType): void => {
  commonEventParams.deviceType = type
}

export const gtmSetSafeAddress = (safeAddress: string): void => {
  commonEventParams.safeAddress = safeAddress.slice(2) // Remove 0x prefix because GA converts it to a number otherwise
}

export const gtmSetUserProperty = (name: AnalyticsUserProperties, value: string): void => {
  window.gtag?.('set', 'user_properties', { [name]: value })

  if (!IS_PRODUCTION) {
    console.info('[GA] - set user_properties', name, '=', value)
  }
}

export const gtmTrackPageview = (pagePath: string): void => {
  const event = {
    ...commonEventParams,
    page_location: `${location.origin}${pagePath}`,
    page_path: pagePath,
    send_to: GA_TRACKING_ID,
  }

  window.gtag?.('event', 'page_view', event)

  if (!IS_PRODUCTION) {
    console.info('[GA] -', event)
  }
}
