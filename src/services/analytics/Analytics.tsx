import Script from 'next/script'
import { useLayoutEffect } from 'react'
import { GA_TRACKING_ID } from '@/config/constants'
import { gtmInit, isGaConfigured } from './gtm'
import useGtm from './useGtm'

/**
 * Loads Google Analytics only after the user has consented to analytics cookies.
 */
const Analytics = () => {
  const isAnalyticsEnabled = useGtm()
  const shouldLoad = isAnalyticsEnabled && isGaConfigured()

  // Queue the gtag configuration before the script is injected
  useLayoutEffect(() => {
    if (shouldLoad) {
      gtmInit()
    }
  }, [shouldLoad])

  if (!shouldLoad) return null

  return <Script id="gtag" src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`} />
}

export default Analytics
