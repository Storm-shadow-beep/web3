import {
  ArrowUpRight,
  CircleAlert,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { shortAddress } from '../lib/format'
import { Logo, Spinner } from './Brand'

function ContractSketch({ address }) {
  return (
    <div className="art-contract">
      <div className="art-contract-head">
        <span>SimpleStorage.sol</span>
        <span className="art-contract-tag">contract</span>
      </div>
      <div className="art-code">
        <span>
          <b>string</b> private message
        </span>
        <span>
          <b>function</b> getMessage()
        </span>
        <span>
          <b>function</b> setMessage(string)
        </span>
      </div>
      <div className="art-address mono">
        {address ? shortAddress(address, 12, 8) : 'address not configured'}
      </div>
    </div>
  )
}

export function ConnectScreen({
  status,
  error,
  address,
  configValid,
  onConnect,
}) {
  const missing = status === 'missing'
  const connecting = status === 'connecting'

  return (
    <section className="onboarding">
      <div className="onboard-art">
        <div className="art-top">
          <Logo size={30} />
          <span className="art-brand">Silo</span>
        </div>

        <div className="art-body">
          <p className="art-eyebrow">SimpleStorage frontend</p>
          <h1>
            One contract.
            <br />
            One message.
            <br />
            Your wallet.
          </h1>
          <p className="art-copy">
            Connect MetaMask to read the message stored on-chain and sign a new
            one. No extra accounts, no seed phrases.
          </p>
        </div>

        <div className="art-footer">
          <ContractSketch address={address} />
          <div className="art-badges">
            <span>
              <ShieldCheck size={14} />
              Keys stay in MetaMask
            </span>
            <span>
              <Lock size={14} />
              Every write is signed
            </span>
          </div>
        </div>
      </div>

      <div className="onboard-panel">
        <div>
          <p className="eyebrow">Get started</p>
          <h2 className="onboard-title">
            {missing ? 'MetaMask not detected' : 'Connect your wallet'}
          </h2>
          <p className="onboard-copy">
            {missing
              ? 'Install MetaMask to use Silo. Once it is installed, come back to this tab and retry.'
              : 'Silo reads your account and network from MetaMask. You approve every transaction in the wallet.'}
          </p>
        </div>

        {!configValid && (
          <div className="inline-alert" role="alert">
            <CircleAlert size={17} />
            <span>
              The contract address or ABI is missing. Add{' '}
              <code>Simple_Storage_Address</code> and <code>ABI</code> to the{' '}
              <code>.env</code> file, then restart the dev server.
            </span>
          </div>
        )}

        {error && (
          <div className="inline-alert danger" role="alert">
            <CircleAlert size={17} />
            <span>{error}</span>
          </div>
        )}

        {missing ? (
          <div className="onboard-actions">
            <a
              className="btn btn-primary"
              href="https://metamask.io/download/"
              target="_blank"
              rel="noreferrer"
            >
              Install MetaMask
              <ArrowUpRight size={17} />
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onConnect}
            >
              I&apos;ve installed it — retry
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-connect"
            onClick={onConnect}
            disabled={connecting || !configValid}
          >
            {connecting ? <Spinner size={18} /> : <Wallet size={18} />}
            {connecting ? 'Connecting to MetaMask…' : 'Connect MetaMask'}
          </button>
        )}

        <ol className="steps">
          <li>
            <span>01</span>
            Connect on the network where SimpleStorage is deployed.
          </li>
          <li>
            <span>02</span>
            Read the current message straight from the contract.
          </li>
          <li>
            <span>03</span>
            Sign one transaction to replace it with yours.
          </li>
        </ol>

        <p className="fineprint">
          <Lock size={13} />
          Silo never asks for your seed phrase or private key.
        </p>
      </div>
    </section>
  )
}
