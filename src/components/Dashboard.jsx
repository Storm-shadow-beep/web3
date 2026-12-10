import {
  ArrowUpRight,
  Copy,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { explorerAddress, getChain } from '../lib/chain'
import { formatBalance, shortAddress } from '../lib/format'
import { copyText } from '../lib/clipboard'
import { Identicon } from './Brand'
import { StorageCard } from './StorageCard'

function BalanceCard({ wallet, onRefreshAll, onNotify }) {
  const chain = getChain(wallet.chainId)
  const accountUrl = explorerAddress(wallet.chainId, wallet.account)

  const handleCopy = async () => {
    const copied = await copyText(wallet.account)
    onNotify(copied ? 'Address copied' : 'Could not copy address')
  }

  return (
    <section className="wallet-card" aria-label="Wallet overview">
      <div className="wallet-head">
        <span className="wallet-label">Total balance</span>
        <span className="chain-chip">
          <span className="status-dot" />
          {chain.name}
        </span>
      </div>

      <div className="balance">
        <span className="balance-amount">{formatBalance(wallet.balance)}</span>
        <span className="balance-unit">{chain.currency}</span>
      </div>

      <div className="wallet-account">
        <Identicon address={wallet.account} size={36} />
        <div className="wallet-account-meta">
          <span className="wallet-account-label">Connected account</span>
          <span className="wallet-account-address mono">
            {shortAddress(wallet.account, 8, 6)}
          </span>
        </div>
        <button
          type="button"
          className="wallet-icon-btn"
          onClick={handleCopy}
          aria-label="Copy account address"
          title="Copy account address"
        >
          <Copy size={15} />
        </button>
      </div>

      <div className="wallet-actions">
        <button
          type="button"
          className="wallet-action"
          onClick={onRefreshAll}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
        {accountUrl ? (
          <a
            className="wallet-action"
            href={accountUrl}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            Explorer
          </a>
        ) : (
          <button
            type="button"
            className="wallet-action"
            onClick={handleCopy}
          >
            <Copy size={15} />
            Copy address
          </button>
        )}
      </div>

      <p className="wallet-foot">
        <ShieldCheck size={14} />
        Secured by MetaMask · keys stay in your wallet
      </p>
    </section>
  )
}

function NetworkCard({ wallet, storage, onNotify }) {
  const chain = getChain(wallet.chainId)
  const accountUrl = explorerAddress(wallet.chainId, wallet.account)
  const contractUrl = explorerAddress(wallet.chainId, storage.address)

  const handleCopy = async (value, label) => {
    const copied = await copyText(value)
    onNotify(copied ? `${label} copied` : 'Could not copy')
  }

  return (
    <section className="card card-pad network-card">
      <div className="section-head">
        <div>
          <p className="eyebrow">Connection</p>
          <h2 className="card-title">Network & contract</h2>
        </div>
        <span className="status-badge neutral mono">#{wallet.chainId}</span>
      </div>

      <dl className="meta-list">
        <div className="meta-row">
          <dt>Network</dt>
          <dd>{chain.name}</dd>
        </div>
        <div className="meta-row">
          <dt>Native currency</dt>
          <dd>{chain.currency}</dd>
        </div>
        <div className="meta-row">
          <dt>Contract</dt>
          <dd className="meta-address">
            <span className="mono" title={storage.address}>
              {shortAddress(storage.address, 8, 6)}
            </span>
            <button
              type="button"
              className="icon-btn subtle"
              onClick={() => handleCopy(storage.address, 'Contract address')}
              aria-label="Copy contract address"
              title="Copy contract address"
            >
              <Copy size={14} />
            </button>
          </dd>
        </div>
      </dl>

      {accountUrl && (
        <a
          className="link-row"
          href={accountUrl}
          target="_blank"
          rel="noreferrer"
        >
          View account on {chain.name}
          <ArrowUpRight size={15} />
        </a>
      )}

      {contractUrl && (
        <a
          className="link-row"
          href={contractUrl}
          target="_blank"
          rel="noreferrer"
        >
          View contract on {chain.name}
          <ArrowUpRight size={15} />
        </a>
      )}
    </section>
  )
}

export function Dashboard({
  wallet,
  storage,
  onNotify,
  onRefreshAll,
}) {
  return (
    <div className="dashboard">
      <div className="dash-left">
        <BalanceCard
          wallet={wallet}
          onRefreshAll={onRefreshAll}
          onNotify={onNotify}
        />
        <NetworkCard
          wallet={wallet}
          storage={storage}
          onNotify={onNotify}
        />
      </div>

      <StorageCard
        wallet={wallet}
        storage={storage}
        onNotify={onNotify}
        onRefreshAll={onRefreshAll}
      />
    </div>
  )
}
