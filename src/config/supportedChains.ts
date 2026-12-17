// Built-in networks: generated from the Protofire Safe Client Gateway (https://gateway.safe.protofire.io)
// into src/config/__generated__/chains.json on `yarn install` / `yarn build` (not committed).
// To change the set of networks edit scripts/sync-chains.mjs (e.g. EXCLUDED_CHAINS) and run `yarn sync-chains`.

import { type ChainInfo } from '@safe-global/safe-gateway-typescript-sdk'
import GATEWAY_CHAINS from './__generated__/chains.json'

const SUPPORTED_CHAINS = GATEWAY_CHAINS as unknown as ChainInfo[]

export const getChainsConfig = (): ChainInfo[] => {
  return SUPPORTED_CHAINS
}

export default getChainsConfig
