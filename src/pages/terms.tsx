import type { NextPage } from 'next'
import Head from 'next/head'
import { BRAND_NAME } from '@/config/constants'
import { TERMS_LINK } from '@/config/constants.extra'
import RemoteMarkdown from '@/components/common/RemoteMarkdown'

const Terms: NextPage = () => {
  return (
    <>
      <Head>
        <title>{`${BRAND_NAME} – Terms`}</title>
      </Head>

      <main style={{ lineHeight: '1.5' }}>
        <RemoteMarkdown url={TERMS_LINK} name="terms" />
      </main>
    </>
  )
}

export default Terms
