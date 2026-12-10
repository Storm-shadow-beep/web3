import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  Wallet,
} from 'lucide-react'
import { getChain, explorerAddress } from '../lib/chain'
import { shortAddress } from '../lib/format'
import { copyText } from '../lib/clipboard'
import { Identicon, Logo, Spinner } from './Brand'

function AccountMenu({ account, chainId, onDisconnect, onNotify }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const chain = getChain(chainId)
  const addressUrl = explorerAddress(chainId, account)

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleCopy = async () => {
    const copied = await copyText(account)
    onNotify(copied ? 'Address copied' : 'Could not copy address')
    setOpen(false)
  }

  return (
    <div className="account" ref={rootRef}>
      <button
        type="button"
        className="account-trigger"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${account}`}
      >
        <Identicon address={account} size={30} />
        <span className="account-address">{shortAddress(account)}</span>
        <ChevronDown size={15} className={open ? 'chevron open' : 'chevron'} />
      </button>

      {open && (
        <div className="dropdown" role="menu">
          <div className="dropdown-head">
            <span className="dropdown-label">Connected account</span>
            <span className="dropdown-full mono">{account}</span>
          </div>

          <button type="button" role="menuitem" onClick={handleCopy}>
            <Copy size={15} />
            Copy address
          </button>

          {addressUrl && (
            <a
              href={addressUrl}
              target="_blank"
              rel="noreferrer"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <ExternalLink size={15} />
              View on {chain.name} explorer
            </a>
          )}

          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setOpen(false)
              onDisconnect()
            }}
          >
            <LogOut size={15} />
            Disconnect
          </button>
        </div>
      )}
    </div>
  )
}

export function Header({ wallet, onConnect, onDisconnect, onNotify }) {
  const chain = getChain(wallet.chainId)
  const connected = wallet.status === 'connected'

  return (
    <header className="topbar">
      <div className="brand">
        <Logo size={34} />
        <span className="brand-name">Silo</span>
        <span className="brand-tag">SimpleStorage</span>
      </div>

      <div className="topbar-right">
        {connected && (
          <span
            className="network-pill"
            title="Network reported by your wallet"
          >
            <span className="status-dot" />
            <span>{chain.name}</span>
            <span className="chain-id">{wallet.chainId}</span>
          </span>
        )}

        {connected ? (
          <AccountMenu
            account={wallet.account}
            chainId={wallet.chainId}
            onDisconnect={onDisconnect}
            onNotify={onNotify}
          />
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onConnect}
            disabled={
              wallet.status === 'connecting' || wallet.status === 'checking'
            }
          >
            {wallet.status === 'connecting' ||
            wallet.status === 'checking' ? (
              <Spinner size={15} />
            ) : (
              <Wallet size={15} />
            )}
            {wallet.status === 'checking'
              ? 'Checking…'
              : wallet.status === 'connecting'
                ? 'Connecting…'
                : 'Connect'}
          </button>
        )}
      </div>
    </header>
  )
}
