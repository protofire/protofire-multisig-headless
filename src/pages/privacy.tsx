import type { NextPage } from 'next'
import Head from 'next/head'
import { BRAND_NAME } from '@/config/constants'
import { PRIVACY_POLICY_LINK } from '@/config/constants.extra'
import RemoteMarkdown from '@/components/common/RemoteMarkdown'

const PrivacyPolicy: NextPage = () => {
  return (
    <>
      <Head>
        <title>{`${BRAND_NAME} – Privacy Policy`}</title>
      </Head>

      <main style={{ lineHeight: '1.5' }}>
        <RemoteMarkdown url={PRIVACY_POLICY_LINK} name="privacy policy" />
      </main>
    </>
  )
}

export default PrivacyPolicy
