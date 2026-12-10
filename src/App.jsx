import { useCallback, useState } from 'react'
import { Header } from './components/Header'
import { ConnectScreen } from './components/ConnectScreen'
import { Dashboard } from './components/Dashboard'
import { Toast } from './components/Toast'
import { Logo, Spinner } from './components/Brand'
import { useWallet } from './hooks/useWallet'
import { useStorage } from './hooks/useStorage'

function BootScreen() {
  return (
    <div className="boot">
      <Logo size={42} />
      <p>
        <Spinner size={15} /> Checking your wallet…
      </p>
    </div>
  )
}

export default function App() {
  const wallet = useWallet()
  const [toast, setToast] = useState(null)

  const notify = useCallback((message) => {
    setToast({ id: Date.now(), message })
  }, [])

  const clearToast = useCallback(() => setToast(null), [])

  const storage = useStorage({
    provider: wallet.provider,
    signer: wallet.signer,
    account: wallet.account,
    chainId: wallet.chainId,
    onSuccess: wallet.refreshBalance,
  })

  const refreshAll = useCallback(() => {
    wallet.refreshBalance()
    if (wallet.status === 'connected') storage.refresh()
  }, [wallet.refreshBalance, wallet.status, storage.refresh])

  const connected = wallet.status === 'connected'

  return (
    <div className="app-shell">
      <Header
        wallet={wallet}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
        onNotify={notify}
      />

      <main className="main">
        {wallet.status === 'checking' ? (
          <BootScreen />
        ) : connected ? (
          <Dashboard
            wallet={wallet}
            storage={storage}
            onNotify={notify}
            onRefreshAll={refreshAll}
          />
        ) : (
          <ConnectScreen
            status={wallet.status}
            error={wallet.error}
            address={storage.address}
            configValid={storage.configValid}
            onConnect={wallet.connect}
          />
        )}
      </main>

      <footer className="site-foot">
        <span>Silo is a local demo frontend for the SimpleStorage contract.</span>
        <span>React · ethers v6 · MetaMask</span>
      </footer>

      <Toast toast={toast} onDone={clearToast} />
    </div>
  )
}
