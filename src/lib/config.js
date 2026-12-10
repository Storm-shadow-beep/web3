const fallback = { address: '', abi: [] }

export const contractConfig =
  typeof __CONTRACT_CONFIG__ === 'object' && __CONTRACT_CONFIG__
    ? __CONTRACT_CONFIG__
    : fallback
