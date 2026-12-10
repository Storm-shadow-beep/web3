import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

/**
 * Extract the ABI array from the .env file.
 *
 * dotenv cannot parse the pasted ABI because it is an unquoted multiline JSON
 * value followed by another variable. This scans for the balanced JSON array
 * starting at `ABI=` instead.
 */
function extractAbi(raw) {
  const keyIndex = raw.search(/^\s*ABI\s*=/m)
  if (keyIndex === -1) return []

  const start = raw.indexOf('[', keyIndex)
  if (start === -1) return []

  let depth = 0
  let inString = false
  let escaped = false

  for (let i = start; i < raw.length; i += 1) {
    const char = raw[i]

    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }

    if (char === '"') inString = true
    else if (char === '[') depth += 1
    else if (char === ']') {
      depth -= 1
      if (depth === 0) return JSON.parse(raw.slice(start, i + 1))
    }
  }

  throw new Error('Unbalanced JSON array after ABI=')
}

function readContractConfig() {
  let raw = ''
  try {
    raw = fs.readFileSync(path.resolve(process.cwd(), '.env'), 'utf8')
  } catch {
    console.warn('[silo] No .env file found. Add Simple_Storage_Address and ABI.')
  }

  const addressMatch = raw.match(
    /^\s*Simple_Storage_Address\s*=\s*["']?([^"'\s#]+)/m,
  )
  const address = (
    process.env.VITE_CONTRACT_ADDRESS ||
    process.env.CONTRACT_ADDRESS ||
    addressMatch?.[1] ||
    ''
  ).trim()

  let abi = []
  try {
    abi = extractAbi(raw)
  } catch (error) {
    console.warn(`[silo] Could not parse ABI from .env: ${error.message}`)
  }

  if (!address) {
    console.warn('[silo] Simple_Storage_Address is missing from .env.')
  }
  if (abi.length === 0) {
    console.warn('[silo] No ABI entries were found in .env.')
  }

  return { address, abi }
}

export default defineConfig(() => {
  const contract = readContractConfig()

  return {
    plugins: [react()],
    define: {
      __CONTRACT_CONFIG__: JSON.stringify(contract),
    },
    server: {
      port: 5173,
    },
  }
})
