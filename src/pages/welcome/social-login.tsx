import type { NextPage } from 'next'
import Head from 'next/head'
import NewSafeSocial from '@/components/welcome/NewSafeSocial'
import { BRAND_NAME } from '@/config/constants'

const SocialLogin: NextPage = () => {
  return (
    <>
      <Head>
        <title>{`${BRAND_NAME} – Welcome`}</title>
      </Head>

      <NewSafeSocial />
    </>
  )
}

export default SocialLogin
