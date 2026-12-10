const CHAINS = {
  1: { name: 'Ethereum', currency: 'ETH', explorer: 'https://etherscan.io' },
  10: {
    name: 'OP Mainnet',
    currency: 'ETH',
    explorer: 'https://optimistic.etherscan.io',
  },
  56: {
    name: 'BNB Smart Chain',
    currency: 'BNB',
    explorer: 'https://bscscan.com',
  },
  97: {
    name: 'BNB Testnet',
    currency: 'tBNB',
    explorer: 'https://testnet.bscscan.com',
  },
  100: {
    name: 'Gnosis',
    currency: 'xDAI',
    explorer: 'https://gnosisscan.io',
  },
  137: {
    name: 'Polygon',
    currency: 'POL',
    explorer: 'https://polygonscan.com',
  },
  1337: { name: 'Localhost', currency: 'ETH', explorer: null },
  8453: { name: 'Base', currency: 'ETH', explorer: 'https://basescan.org' },
  17000: {
    name: 'Holesky',
    currency: 'ETH',
    explorer: 'https://holesky.etherscan.io',
  },
  31337: { name: 'Localhost', currency: 'ETH', explorer: null },
  42161: {
    name: 'Arbitrum One',
    currency: 'ETH',
    explorer: 'https://arbiscan.io',
  },
  43113: {
    name: 'Avalanche Fuji',
    currency: 'AVAX',
    explorer: 'https://testnet.snowtrace.io',
  },
  43114: {
    name: 'Avalanche',
    currency: 'AVAX',
    explorer: 'https://snowtrace.io',
  },
  59141: {
    name: 'Linea Sepolia',
    currency: 'ETH',
    explorer: 'https://sepolia.lineascan.build',
  },
  59144: {
    name: 'Linea',
    currency: 'ETH',
    explorer: 'https://lineascan.build',
  },
  80002: {
    name: 'Polygon Amoy',
    currency: 'POL',
    explorer: 'https://amoy.polygonscan.com',
  },
  84532: {
    name: 'Base Sepolia',
    currency: 'ETH',
    explorer: 'https://sepolia.basescan.org',
  },
  11155111: {
    name: 'Sepolia',
    currency: 'ETH',
    explorer: 'https://sepolia.etherscan.io',
  },
  11155420: {
    name: 'OP Sepolia',
    currency: 'ETH',
    explorer: 'https://sepolia-optimism.etherscan.io',
  },
  421614: {
    name: 'Arbitrum Sepolia',
    currency: 'ETH',
    explorer: 'https://sepolia.arbiscan.io',
  },
  560048: {
    name: 'Hoodi',
    currency: 'ETH',
    explorer: 'https://hoodi.etherscan.io',
  },
}

export function getChain(chainId) {
  if (chainId == null) {
    return { name: 'Unknown network', currency: 'ETH', explorer: null }
  }

  return (
    CHAINS[chainId] ?? {
      name: `Chain ${chainId}`,
      currency: 'ETH',
      explorer: null,
    }
  )
}

export function explorerAddress(chainId, address) {
  const chain = getChain(chainId)
  return chain.explorer ? `${chain.explorer}/address/${address}` : null
}

export function explorerTx(chainId, hash) {
  const chain = getChain(chainId)
  return chain.explorer ? `${chain.explorer}/tx/${hash}` : null
}
