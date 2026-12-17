import { networks } from '@safe-global/protocol-kit/dist/src/utils/eip-3770/config'
/**
 * A static shortName<->chainId dictionary
 * E.g.:
 *
 * {
 *   eth: '1',
 *   gor: '5',
 *   ...
 * }
 */
type Chains = Record<string, string>

const chains = networks.reduce<Chains>((result, { shortName, chainId }) => {
  result[shortName] = chainId.toString()
  return result
}, {})

// Built-in networks ship their own logo (chainLogoUri); this is the fallback for anything else
export const getChainLogo = (_chainId: string, backup?: string) => {
  return backup || '/images/networks/unknown.png'
}

export default chains
