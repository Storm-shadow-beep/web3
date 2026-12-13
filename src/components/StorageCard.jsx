import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Copy,
  ExternalLink,
  Radio,
  RefreshCw,
  Send,
  X,
} from 'lucide-react'
import { getChain, explorerTx } from '../lib/chain'
import { clockTime, shortAddress, timeAgo } from '../lib/format'
import { copyText } from '../lib/clipboard'
import { Spinner } from './Brand'

function TxStatus({ tx, chainId, onDismiss }) {
  if (!tx) return null

  const txUrl = tx.hash ? explorerTx(chainId, tx.hash) : null
  const content = {
    signing: {
      title: 'Confirm in MetaMask',
      detail: 'Review the transaction and approve it in your wallet.',
    },
    pending: {
      title: 'Transaction pending',
      detail: 'Sent to the network. Waiting for confirmation.',
    },
    success: {
      title: 'Message updated',
      detail: 'The new message is confirmed on-chain.',
    },
    error: {
      title: 'Transaction failed',
      detail: tx.error,
    },
  }[tx.status]

  return (
    <div
      className={`tx tx-${tx.status}`}
      role="status"
      aria-live="polite"
    >
      <span className="tx-icon">
        {tx.status === 'signing' || tx.status === 'pending' ? (
          <Spinner size={17} />
        ) : tx.status === 'success' ? (
          <CheckCircle2 size={17} />
        ) : (
          <CircleAlert size={17} />
        )}
      </span>

      <div className="tx-body">
        <p className="tx-title">{content.title}</p>
        <p className="tx-detail">{content.detail}</p>
        {tx.hash && (
          <p className="tx-hash">
            <span className="mono">{shortAddress(tx.hash, 10, 8)}</span>
            {txUrl && (
              <a href={txUrl} target="_blank" rel="noreferrer">
                View <ArrowUpRight size={12} />
              </a>
            )}
          </p>
        )}
      </div>

      {tx.status === 'error' && (
        <button
          type="button"
          className="tx-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss transaction status"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}

export function StorageCard({
  wallet,
  storage,
  onNotify,
  onRefreshAll,
}) {
  const [message, setMessage] = useState('')
  const [, setTick] = useState(0)
  const chain = getChain(wallet.chainId)

  useEffect(() => {
    setMessage('')
  }, [wallet.account, wallet.chainId])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTick((value) => value + 1)
    }, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  const busy =
    storage.tx?.status === 'signing' || storage.tx?.status === 'pending'
  const canWrite =
    storage.configValid && !storage.missing && !storage.readError && !busy
  const canSubmit = canWrite && message.trim().length > 0

  const handleCopy = async (value, label) => {
    const copied = await copyText(value)
    onNotify(copied ? `${label} copied` : 'Could not copy')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    const updated = await storage.setMessage(message)
    if (updated) setMessage('')
  }

  let badge = { label: 'Live', tone: 'live' }
  if (!storage.configValid) badge = { label: 'Config', tone: 'neutral' }
  else if (storage.missing) badge = { label: 'Not found', tone: 'warn' }
  else if (storage.readError) badge = { label: 'Read failed', tone: 'warn' }
  else if (storage.loading) badge = { label: 'Reading', tone: 'neutral' }

  return (
    <section className="card storage-card">
      <div className="storage-inner">
        <div className="section-head">
          <div>
            <p className="eyebrow">Contract</p>
            <h2 className="card-title">SimpleStorage</h2>
          </div>
          <span className={`status-badge ${badge.tone}`}>
            {badge.tone === 'live' && <span className="status-dot" />}
            {badge.label}
          </span>
        </div>

        {!storage.configValid ? (
          <div className="state-panel">
            <span className="state-icon">
              <CircleAlert size={20} />
            </span>
            <h3>Contract config is incomplete</h3>
            <p>
              Check the contract address in <code>src/lib/config.js</code>{' '}
              (or set <code>VITE_CONTRACT_ADDRESS</code>) and the ABI in{' '}
              <code>src/lib/abi.json</code>, then rebuild.
            </p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onRefreshAll}
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        ) : storage.missing ? (
          <div className="state-panel">
            <span className="state-icon warn">
              <CircleAlert size={20} />
            </span>
            <h3>Contract not found on {chain.name}</h3>
            <p>
              No bytecode at{' '}
              <span className="mono">{shortAddress(storage.address, 8, 6)}</span>{' '}
              on chain {wallet.chainId}. Switch MetaMask to the network where you
              deployed SimpleStorage, or update{' '}
              <code>src/lib/config.js</code>.
            </p>
            <div className="state-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onRefreshAll}
              >
                <RefreshCw size={14} />
                Retry
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleCopy(storage.address, 'Contract address')}
              >
                <Copy size={14} />
                Copy address
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="message-panel">
              <div className="message-panel-head">
                <span className="eyebrow">Stored message</span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={storage.refresh}
                  disabled={storage.refreshing}
                  aria-label="Refresh stored message"
                  title="Refresh stored message"
                >
                  <RefreshCw
                    size={15}
                    className={storage.refreshing ? 'spin' : ''}
                  />
                </button>
              </div>

              {storage.loading ? (
                <div className="message-skeleton" aria-label="Reading message">
                  <span />
                  <span />
                </div>
              ) : (
                <blockquote className={storage.message ? '' : 'muted'}>
                  {storage.message
                    ? storage.message
                    : 'The contract has no message yet.'}
                </blockquote>
              )}

              <p className="message-meta">
                {storage.checkedAt
                  ? `Read ${timeAgo(storage.checkedAt)} from chain ${wallet.chainId}`
                  : 'Waiting for the first read'}
              </p>
            </div>

            {storage.readError && (
              <div className="inline-alert danger" role="alert">
                <CircleAlert size={17} />
                <span>{storage.readError}</span>
                <button type="button" onClick={storage.refresh}>
                  Retry
                </button>
              </div>
            )}

            <form className="composer" onSubmit={handleSubmit}>
              <div className="composer-head">
                <label htmlFor="new-message">Write a new message</label>
                <span className="char-count mono">{message.length} / 500</span>
              </div>

              <div className="input-shell">
                <textarea
                  id="new-message"
                  value={message}
                  onChange={(event) =>
                    setMessage(event.target.value.slice(0, 500))
                  }
                  placeholder='e.g. "hello from my wallet"'
                  rows={3}
                  disabled={!canWrite}
                  spellCheck="false"
                />
              </div>

              <div className="composer-row">
                <p className="hint">
                  Calls <code>setMessage(string)</code> and emits{' '}
                  <code>MessageUpdated</code>. You pay gas.
                </p>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!canSubmit}
                >
                  {busy ? <Spinner size={15} /> : <Send size={15} />}
                  {storage.tx?.status === 'signing'
                    ? 'Confirm in wallet…'
                    : storage.tx?.status === 'pending'
                      ? 'Pending…'
                      : 'Update message'}
                </button>
              </div>
            </form>

            <TxStatus
              tx={storage.tx}
              chainId={wallet.chainId}
              onDismiss={storage.dismissTx}
            />
          </>
        )}

        <div className="activity">
          <div className="activity-head">
            <h3>Activity</h3>
            <span>
              {storage.activity.length
                ? `${storage.activity.length} event${
                    storage.activity.length === 1 ? '' : 's'
                  }`
                : 'This session'}
            </span>
          </div>

          {storage.activity.length === 0 ? (
            <div className="activity-empty">
              <Radio size={15} />
              Messages you set will appear here. Messages set by others show up
              live while this tab is open.
            </div>
          ) : (
            <ul className="activity-list">
              {storage.activity.map((item) => {
                const txUrl = explorerTx(wallet.chainId, item.hash)
                return (
                  <li className="activity-item" key={item.id}>
                    <span className={`activity-icon ${item.kind}`}>
                      {item.kind === 'sent' ? (
                        <ArrowUpRight size={14} />
                      ) : (
                        <Radio size={14} />
                      )}
                    </span>
                    <span className="activity-main">
                      <span className="activity-message" title={item.message}>
                        {item.message || '(empty string)'}
                      </span>
                      <span className="activity-sub mono">
                        {item.kind === 'sent' ? 'You' : 'On-chain'} ·{' '}
                        {clockTime(item.at)} · {shortAddress(item.hash, 6, 4)}
                      </span>
                    </span>
                    {txUrl && (
                      <a
                        className="activity-link"
                        href={txUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="View transaction"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
