import type { NextPage } from 'next'
import Head from 'next/head'
import { BRAND_NAME } from '@/config/constants'
import { COOKIE_LINK } from '@/config/constants.extra'
import RemoteMarkdown from '@/components/common/RemoteMarkdown'

const CookiePolicy: NextPage = () => {
  return (
    <>
      <Head>
        <title>{`${BRAND_NAME} – Cookie policy`}</title>
      </Head>

      <main style={{ lineHeight: '1.5' }}>
        <RemoteMarkdown url={COOKIE_LINK} name="cookie policy" />
      </main>
    </>
  )
}

export default CookiePolicy
