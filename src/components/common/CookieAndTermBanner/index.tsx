import { useEffect, useState, type ReactElement } from 'react'
import classnames from 'classnames'
import { Grid, Paper } from '@mui/material'
import { useForm } from 'react-hook-form'
import * as metadata from '@/markdown/terms/version'

import { useAppDispatch, useAppSelector } from '@/store'
import {
  selectCookies,
  CookieAndTermType,
  saveCookieAndTermConsent,
  hasAcceptedTerms,
} from '@/store/cookiesAndTermsSlice'

import css from './styles.module.css'
import { styles } from './constants'
import IntroText from './IntroText'
import CookieOptionsList, { type CookieFormData } from './CookieOptionsList'
import CookieBannerActions from './CookieBannerActions'

export const CookieAndTermBanner = ({
  inverted,
  onSaved,
}: {
  inverted?: boolean
  onSaved?: () => void
}): ReactElement => {
  const dispatch = useAppDispatch()
  const cookies = useAppSelector(selectCookies)

  const { control, getValues, setValue } = useForm<CookieFormData>({
    defaultValues: {
      [CookieAndTermType.TERMS]: true,
      [CookieAndTermType.NECESSARY]: true,
      [CookieAndTermType.ANALYTICS]: cookies[CookieAndTermType.ANALYTICS] ?? false,
    },
  })

  const handleAccept = () => {
    dispatch(
      saveCookieAndTermConsent({
        ...getValues(),
        termsVersion: metadata.version,
      }),
    )
    onSaved?.()
  }

  const handleAcceptAll = () => {
    setValue(CookieAndTermType.ANALYTICS, true)
    setTimeout(handleAccept, 300)
  }

  return (
    <Paper data-testid="cookies-popup" className={classnames(css.container, { [css.inverted]: inverted })}>
      <form>
        <Grid container sx={{ alignItems: 'center' }}>
          <Grid item xs>
            <IntroText lastUpdated={metadata.lastUpdated} />

            <Grid container sx={styles.optionsGrid}>
              <CookieOptionsList control={control} />
            </Grid>

            <CookieBannerActions onAccept={handleAccept} onAcceptAll={handleAcceptAll} />
          </Grid>
        </Grid>
      </form>
    </Paper>
  )
}

const CookieBannerPopup = (): ReactElement | null => {
  const hasAccepted = useAppSelector(hasAcceptedTerms)
  // The persisted consent is hydrated in a layout-phase lifecycle, so wait for the first passive effect
  // to avoid flashing the banner for users who have already accepted
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  return isMounted && !hasAccepted ? (
    <div className={css.popup}>
      <CookieAndTermBanner inverted />
    </div>
  ) : null
}

export default CookieBannerPopup
