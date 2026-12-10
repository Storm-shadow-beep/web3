import { useMemo } from 'react'
import { Loader2 } from 'lucide-react'

function hashAddress(address) {
  let hash = 2166136261
  const value = (address || '0x0').toLowerCase()

  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

export function Logo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="logo-mark"
    >
      <rect width="32" height="32" rx="9" fill="#141416" />
      <rect x="9" y="7.5" width="14" height="4.4" rx="2.2" fill="#F6851B" />
      <rect x="9" y="13.8" width="14" height="4.4" rx="2.2" fill="#F7F6F2" />
      <rect
        x="9"
        y="20.1"
        width="9.4"
        height="4.4"
        rx="2.2"
        fill="#F7F6F2"
        opacity="0.55"
      />
    </svg>
  )
}

export function Identicon({ address, size = 34 }) {
  const { cells, background } = useMemo(() => {
    const hash = hashAddress(address)
    let seed = hash || 1

    const random = () => {
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      seed >>>= 0
      return seed / 4294967296
    }

    const hue = hash % 360
    const primary = `hsl(${hue} 58% 46%)`
    const secondary = `hsl(${(hue + 42) % 360} 64% 54%)`
    const next = []

    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 3; x += 1) {
        if (random() < 0.52) continue

        const color = random() > 0.72 ? secondary : primary
        next.push([x, y, color])
        if (x < 2) next.push([4 - x, y, color])
      }
    }

    return {
      cells: next,
      background: `hsl(${hue} 26% 94%)`,
    }
  }, [address])

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      aria-hidden="true"
      className="identicon"
    >
      <rect width="5" height="5" rx="1.1" fill={background} />
      {cells.map(([x, y, color], index) => (
        <rect
          key={`${x}-${y}-${index}`}
          x={x + 0.1}
          y={y + 0.1}
          width="0.8"
          height="0.8"
          rx="0.17"
          fill={color}
        />
      ))}
    </svg>
  )
}

export function Spinner({ size = 16 }) {
  return <Loader2 size={size} className="spin" aria-hidden="true" />
}
