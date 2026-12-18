import { FEATURES } from '@/utils/chains'
import { selectChains } from '@/store/chainsSlice'
import getChainsConfig from '@/config/supportedChains'
import type { RootState } from '@/store'
import type { ChainInfo } from '@/store/customChainsSlice'

const mockFlags = { customChainsEnabled: false }
jest.mock('@/config/constants', () => ({
  ...jest.requireActual('@/config/constants'),
  get CUSTOM_CHAINS_ENABLED() {
    return mockFlags.customChainsEnabled
  },
}))

const customChain = { chainId: '9988776', shortName: 'custom-test', custom: true } as ChainInfo

const makeState = () =>
  ({
    chains: { data: getChainsConfig(), loading: false },
    customChains: [customChain],
  } as unknown as RootState)

describe('selectChains', () => {
  it('hides saved custom chains when custom chains are disabled', () => {
    mockFlags.customChainsEnabled = false
    const { data } = selectChains(makeState())

    expect(data.some((chain) => chain.chainId === customChain.chainId)).toBe(false)
    expect(data).toHaveLength(getChainsConfig().length)
  })

  it('includes saved custom chains when custom chains are enabled', () => {
    mockFlags.customChainsEnabled = true
    const { data } = selectChains(makeState())

    expect(data.some((chain) => chain.chainId === customChain.chainId)).toBe(true)
  })
})

describe('built-in chains', () => {
  const chains = getChainsConfig()

  it('has unique chain ids and short names', () => {
    expect(new Set(chains.map((c) => c.chainId)).size).toBe(chains.length)
    expect(new Set(chains.map((c) => c.shortName)).size).toBe(chains.length)
  })

  it('does not enable spending limits on any network', () => {
    expect(
      chains.filter((c) => (c.features as string[]).includes(FEATURES.SPENDING_LIMIT)).map((c) => c.chainId),
    ).toEqual([])
  })

  it('does not ship excluded networks', () => {
    const excluded = ['728126428', '295'] // Tron Mainnet, Hedera
    const ids = new Set(chains.map((c) => c.chainId))
    excluded.forEach((id) => expect(ids.has(id)).toBe(false))
  })
})
