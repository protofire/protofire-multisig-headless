import React from 'react'
import { Box, Grid, SvgIcon, Typography } from '@mui/material'
import css from './styles.module.css'
import CheckFilled from '@/public/images/common/check-filled.svg'

import WelcomeLogin from './WelcomeLogin'
import SafeListDrawer from '@/components/welcome/SafeListDrawer'
import { BRAND_NAME } from '@/config/constants'

const BulletListItem = ({ text }: { text: string }) => (
  <li>
    <SvgIcon className={css.checkIcon} component={CheckFilled} inheritViewBox />
    <Typography color="static.main" fontWeight={700}>
      {text}
    </Typography>
  </li>
)

const NewSafe = () => {
  return (
    <>
      <Grid container spacing={3} p={3} pb={0} flex={1} direction="row-reverse">
        <Grid item xs={12} lg={6}>
          <WelcomeLogin />
        </Grid>
        <Grid item xs={12} lg={6} flex={1}>
          <div className={css.content}>
            <Box minWidth={{ md: 480 }} className={css.sidebar}>
              <SafeListDrawer />
            </Box>

            <Typography variant="h1" fontSize={[44, null, 52]} lineHeight={1} letterSpacing={-1.5} color="static.main">
              Own your assets onchain securely
            </Typography>

            <Typography mb={1} color="static.main">
              You are currently interacting with {BRAND_NAME}.
            </Typography>

            <ul className={css.bulletList}>
              <BulletListItem text="Non-custodial" />
              <BulletListItem text="Built on Safe protocol" />
              <BulletListItem text="Requires no backend services" />
            </ul>

            <Typography variant="caption" component="p" color="static.main" className={css.disclaimer}>
              {BRAND_NAME} is an independent interface built on the open-source Safe smart contracts. It is not a Safe
              product and is not endorsed or sponsored by Safe Ecosystem Foundation or Safe Labs. &ldquo;Safe&rdquo; is
              a trademark of its respective owner.
            </Typography>
          </div>
        </Grid>
      </Grid>
    </>
  )
}

export default NewSafe
