/**
 * Track page views with Google Analytics when the user has consented to analytics cookies
 */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { useAppSelector } from '@/store'
import { CookieAndTermType, hasConsentFor } from '@/store/cookiesAndTermsSlice'
import useChainId from '@/hooks/useChainId'
import useSafeAddress from '@/hooks/useSafeAddress'
import useWallet from '@/hooks/wallets/useWallet'
import { AppRoutes } from '@/config/routes'
import {
  AnalyticsUserProperties,
  DeviceType,
  gtmDisableCookies,
  gtmEnableCookies,
  gtmSetChainId,
  gtmSetDeviceType,
  gtmSetSafeAddress,
  gtmSetUserProperty,
  gtmTrackPageview,
} from './gtm'

const useGtm = (): boolean => {
  const isAnalyticsEnabled = useAppSelector((state) => hasConsentFor(state, CookieAndTermType.ANALYTICS))
  const prevAnalytics = useRef(isAnalyticsEnabled)
  const chainId = useChainId()
  const router = useRouter()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.down('md'))
  const deviceType = isMobile ? DeviceType.MOBILE : isTablet ? DeviceType.TABLET : DeviceType.DESKTOP
  const safeAddress = useSafeAddress()
  const wallet = useWallet()

  // Apply consent changes
  useEffect(() => {
    if (isAnalyticsEnabled === prevAnalytics.current) return
    prevAnalytics.current = isAnalyticsEnabled

    if (isAnalyticsEnabled) {
      gtmEnableCookies()
    } else {
      gtmDisableCookies()
    }
  }, [isAnalyticsEnabled])

  // Set the chain ID before any page view of this render is sent
  useLayoutEffect(() => {
    gtmSetChainId(chainId)
  }, [chainId])

  useEffect(() => {
    gtmSetDeviceType(deviceType)
  }, [deviceType])

  useEffect(() => {
    gtmSetSafeAddress(safeAddress)
  }, [safeAddress])

  // Track page views – the path only, without the query string
  useEffect(() => {
    // Don't track 404 because it's not a real page, it immediately does a client-side redirect
    if (!isAnalyticsEnabled || router.pathname === AppRoutes['404']) return

    gtmTrackPageview(router.pathname)
  }, [router.pathname, isAnalyticsEnabled])

  useEffect(() => {
    if (isAnalyticsEnabled && wallet?.label) {
      gtmSetUserProperty(AnalyticsUserProperties.WALLET_LABEL, wallet.label)
    }
  }, [wallet?.label, isAnalyticsEnabled])

  useEffect(() => {
    if (isAnalyticsEnabled && wallet?.address) {
      gtmSetUserProperty(AnalyticsUserProperties.WALLET_ADDRESS, wallet.address.slice(2))
    }
  }, [wallet?.address, isAnalyticsEnabled])

  return isAnalyticsEnabled
}

export default useGtm
