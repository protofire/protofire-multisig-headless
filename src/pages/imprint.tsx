import type { NextPage } from 'next'
import Head from 'next/head'
import { Typography } from '@mui/material'
import MUILink from '@mui/material/Link'
import { BRAND_NAME, REPO_URL } from '@/config/constants'
import { IMPRINT_LINK } from '@/config/constants.extra'
import RemoteMarkdown from '@/components/common/RemoteMarkdown'
import packageJson from '../../package.json'

// Attribution and source notice required by the GPL-3.0 license of the upstream projects
const OpenSourceNotice = () => (
  <section>
    <Typography variant="h2" mt={4} mb={2}>
      Open source
    </Typography>
    <Typography mb={2}>
      {BRAND_NAME} is based on{' '}
      <MUILink href={REPO_URL} target="_blank" rel="noreferrer">
        Eternal Safe
      </MUILink>
      , a fork of{' '}
      <MUILink href="https://github.com/safe-global/safe-wallet-monorepo" target="_blank" rel="noreferrer">
        Safe{'{Wallet}'}
      </MUILink>
      . The code is open-source, released under the{' '}
      <MUILink href={`${packageJson.homepage}/blob/HEAD/LICENSE`} target="_blank" rel="noreferrer">
        GPL-3.0 license
      </MUILink>
      , and{' '}
      <MUILink href={packageJson.homepage} target="_blank" rel="noreferrer">
        the source code of this version
      </MUILink>{' '}
      is publicly available. All of the libraries it depends on are listed in its package.json. The GPL clearly explains
      that there is no warranty for this free software.
    </Typography>
  </section>
)

const Imprint: NextPage = () => {
  return (
    <>
      <Head>
        <title>{`${BRAND_NAME} – Imprint & Disclaimer`}</title>
      </Head>

      <main style={{ lineHeight: '1.5' }}>
        <RemoteMarkdown url={IMPRINT_LINK} name="Imprint & Disclaimer" />
        <OpenSourceNotice />
      </main>
    </>
  )
}

export default Imprint
