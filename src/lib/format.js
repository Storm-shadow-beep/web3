import { formatEther } from 'ethers'

export function shortAddress(address, lead = 6, tail = 4) {
  if (!address) return ''
  if (address.length <= lead + tail + 2) return address
  return `${address.slice(0, lead)}…${address.slice(-tail)}`
}

export function formatBalance(wei) {
  if (wei == null) return '—'

  const value = Number(formatEther(wei))
  if (value === 0) return '0'
  if (value < 0.0001) return '<0.0001'

  return value.toLocaleString(undefined, {
    maximumFractionDigits: 4,
    minimumFractionDigits: 0,
  })
}

export function timeAgo(timestamp) {
  if (!timestamp) return ''

  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (seconds < 10) return 'just now'
  if (seconds < 60) return `${seconds}s ago`

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  return new Date(timestamp).toLocaleDateString()
}

export function clockTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}
