import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '.'
import { makeLoadableSlice } from './common'
import { type ChainInfo, selectCustomChainsAsLoadable } from '@/store/customChainsSlice'
import getChainsConfig from '@/config/supportedChains'
import { CUSTOM_CHAINS_ENABLED } from '@/config/constants'

const initialState: ChainInfo[] = [...getChainsConfig()]

const { slice, selector } = makeLoadableSlice('chains', initialState)

export const chainsSlice = slice

export const selectChains = createSelector([selector, selectCustomChainsAsLoadable], (chains, customChains) => {
  // Saved custom chains are hidden (but kept in storage) when the feature is disabled
  if (!CUSTOM_CHAINS_ENABLED) {
    return { loading: false, data: chains.data, error: chains.error }
  }

  return {
    loading: false,
    data: [...chains.data, ...customChains.data],
    error: chains.error || customChains.error,
  }
})

export const selectChainById = createSelector(
  [selectChains, (_: RootState, chainId: string) => chainId],
  (chains, chainId) => {
    return chains.data.find((item: ChainInfo) => item.chainId === chainId)
  },
)
