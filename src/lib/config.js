import abi from './abi.json'

// SimpleStorage deployment on Sepolia. The address and ABI are public
// on-chain data, so they live in committed source rather than a
// git-ignored .env file — that keeps the deployed build self-contained.
// Set VITE_CONTRACT_ADDRESS (e.g. in Vercel) to point the app at a
// different deployment without a code change; rebuild after changing it.
const DEFAULT_CONTRACT_ADDRESS = '0x202b33d2bcFdd3a844507F00A9f4D444dEAf5450'

const address = (
  import.meta.env.VITE_CONTRACT_ADDRESS || DEFAULT_CONTRACT_ADDRESS
).trim()

export const contractConfig = { address, abi }
