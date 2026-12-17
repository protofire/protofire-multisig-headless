/**
 * Generates the built-in network list from the Protofire Safe Client Gateway.
 *
 *   node scripts/sync-chains.mjs [gatewayUrl]   (or GATEWAY_URL=...)
 *
 * Runs automatically after `yarn install` and before `yarn build`. Its output is NOT committed (see .gitignore):
 * - src/config/__generated__/chains.json: the complete list of built-in networks (src/config/supportedChains.ts)
 * - public/images/{networks,chains}/<chainId>.<ext>: chain and currency logos
 *
 * - Fetches every page of `<gateway>/v1/chains`
 * - Drops EXCLUDED_CHAINS and chains without Safe contracts in safe-deployments
 * - Keeps only the fields and features this app understands
 * - Removes logos of networks that are no longer in the list
 *
 * The app never talks to the gateway at runtime: the list and logos are baked into the static build.
 * If the gateway is unreachable and a previous list exists, it is kept so offline installs still work.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const requireCjs = createRequire(import.meta.url)
const deployments = requireCjs('@safe-global/safe-deployments')
const modules = requireCjs('@safe-global/safe-modules-deployments')

const GATEWAY_URL = process.env.GATEWAY_URL || 'https://gateway.safe.protofire.io'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_FILE = path.join(ROOT, 'src/config/__generated__/chains.json')
const SAFE_VERSION = '1.4.1'
const FETCH_TIMEOUT_MS = 15_000
const LOGO_CONCURRENCY = 8

// Networks that are not shipped in the UI (chainIds)
const EXCLUDED_CHAINS = new Set([
  '728126428', // Tron Mainnet: not EVM (base58 addresses, Tron RPC)
  '295', // Hedera: native HBAR has 8 decimals over RPC
])

const APP_FEATURES = new Set([
  'SAFE_APPS',
  'NATIVE_WALLETCONNECT',
  'EIP1271',
  'EIP1559',
  'TX_SIMULATION',
  'DEFAULT_TOKENLIST',
  'DOMAIN_LOOKUP',
  'SPENDING_LIMIT',
])

const hasSafeContracts = (chainId) => {
  const filter = { version: SAFE_VERSION, network: chainId }
  return [
    deployments.getSafeSingletonDeployment,
    deployments.getSafeL2SingletonDeployment,
    deployments.getProxyFactoryDeployment,
    deployments.getMultiSendDeployment,
    deployments.getMultiSendCallOnlyDeployment,
    deployments.getCompatibilityFallbackHandlerDeployment,
    deployments.getSignMessageLibDeployment,
    deployments.getCreateCallDeployment,
  ].every((getter) => !!getter(filter)?.networkAddresses[chainId])
}

const hasAllowanceModule = (chainId) =>
  !!modules.getAllowanceModuleDeployment({ network: chainId })?.networkAddresses[chainId]

// fetch() without a timeout can hang install/build forever when the gateway or CDN stalls
const fetchWithTimeout = (url) => fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })

// Like Promise.all(items.map(fn)), but runs at most `limit` calls at a time. Keeps the order of items.
const mapWithConcurrency = async (items, limit, fn) => {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}

// The gateway caps a page at 40 chains whatever the requested limit; the rest comes through the `next` cursor.
// MAX_PAGES stops a cursor that never ends (e.g. a gateway bug returning the same `next`) instead of looping forever.
const PAGE_LIMIT = 40
const MAX_PAGES = 100

const fetchAllChains = async () => {
  const chains = []
  let url = `${GATEWAY_URL}/v1/chains?cursor=limit%3D${PAGE_LIMIT}%26offset%3D0`
  for (let pages = 0; url; pages++) {
    if (pages >= MAX_PAGES) throw new Error(`/v1/chains cursor did not end after ${MAX_PAGES} pages`)
    const res = await fetchWithTimeout(url)
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
    const page = await res.json()
    chains.push(...page.results)
    url = page.next
  }
  return chains
}

// Downloads a logo to public/images/<dir>/<chainId>.<ext> and returns its public path (or the fallback)
const downloadLogo = async (uri, dir, chainId, fallback) => {
  if (!uri) return fallback
  try {
    const res = await fetchWithTimeout(uri)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const ext = path.extname(new URL(uri).pathname).slice(1) || 'png'
    const file = `${chainId}.${ext}`
    fs.mkdirSync(path.join(ROOT, 'public/images', dir), { recursive: true })
    fs.writeFileSync(path.join(ROOT, 'public/images', dir, file), Buffer.from(await res.arrayBuffer()))
    return `/images/${dir}/${file}`
  } catch (e) {
    console.warn(`  ! ${chainId}: could not download ${uri} (${e.message})`)
    return fallback
  }
}

const toAppChain = async (chain) => {
  const features = chain.features.filter((f) => APP_FEATURES.has(f))
  const withoutSpendingLimit = features.filter((f) => f !== 'SPENDING_LIMIT' || hasAllowanceModule(chain.chainId))

  const [chainLogoUri, currencyLogoUri] = await Promise.all([
    downloadLogo(chain.chainLogoUri, 'networks', chain.chainId, null),
    downloadLogo(chain.nativeCurrency.logoUri, 'chains', chain.chainId, ''),
  ])

  return {
    chainId: chain.chainId,
    chainName: chain.chainName,
    description: chain.description || '',
    chainLogoUri,
    l2: chain.l2,
    isTestnet: chain.isTestnet,
    nativeCurrency: {
      ...chain.nativeCurrency,
      logoUri: currencyLogoUri,
    },
    transactionService: chain.transactionService,
    blockExplorerUriTemplate: chain.blockExplorerUriTemplate,
    disabledWallets: chain.disabledWallets,
    ensRegistryAddress: chain.ensRegistryAddress,
    features: withoutSpendingLimit,
    gasPrice: chain.gasPrice,
    // Note: the app does not connect to these automatically, users set their own RPC or use their wallet
    publicRpcUri: chain.publicRpcUri,
    rpcUri: chain.rpcUri,
    safeAppsRpcUri: chain.safeAppsRpcUri,
    shortName: chain.shortName,
    theme: chain.theme,
  }
}

// Logos are stored as <chainId>.<ext>; anything else in these folders (e.g. unknown.png) is kept
const removeStaleLogos = (keepIds) => {
  for (const dir of ['networks', 'chains']) {
    const folder = path.join(ROOT, 'public/images', dir)
    if (!fs.existsSync(folder)) continue
    for (const file of fs.readdirSync(folder)) {
      const id = file.split('.')[0]
      if (/^\d+$/.test(id) && !keepIds.has(id)) {
        fs.unlinkSync(path.join(folder, file))
        console.log(`  - removed stale logo ${dir}/${file}`)
      }
    }
  }
}

// Keeps the previously generated list (if any) instead of failing or shipping a broken one
const keepExistingOrThrow = (reason) => {
  if (!fs.existsSync(OUT_FILE)) throw new Error(reason)
  console.warn(`${reason}, keeping the existing ${path.relative(ROOT, OUT_FILE)}`)
}

const main = async () => {
  console.log(`Fetching chains from ${GATEWAY_URL}`)
  let all
  try {
    all = await fetchAllChains()
  } catch (e) {
    return keepExistingOrThrow(`Could not fetch chains from the gateway (${e.message})`)
  }

  const supported = all.filter((chain) => {
    if (EXCLUDED_CHAINS.has(chain.chainId)) {
      console.log(`  - skip ${chain.chainId} ${chain.chainName}: excluded`)
      return false
    }
    if (!hasSafeContracts(chain.chainId)) {
      console.log(`  - skip ${chain.chainId} ${chain.chainName}: no Safe ${SAFE_VERSION} contracts in safe-deployments`)
      return false
    }
    return true
  })

  // Checked before touching any files: an empty list would build an app without networks
  if (supported.length === 0) {
    return keepExistingOrThrow(`No supported chains in the gateway response (${all.length} chains received)`)
  }

  const result = await mapWithConcurrency(supported, LOGO_CONCURRENCY, toAppChain)

  removeStaleLogos(new Set(result.map((chain) => chain.chainId)))

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
  fs.writeFileSync(OUT_FILE, JSON.stringify(result, null, 2) + '\n')
  console.log(`Wrote ${result.length} of ${all.length} chains to ${path.relative(ROOT, OUT_FILE)}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
