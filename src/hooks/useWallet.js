import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserProvider } from 'ethers'
import { humanizeError } from '../lib/errors'

const initialState = {
  status: 'checking',
  account: null,
  chainId: null,
  provider: null,
  signer: null,
  balance: null,
  error: null,
}

export function useWallet() {
  const [state, setState] = useState(initialState)
  const stateRef = useRef(state)
  const activeRef = useRef(true)
  stateRef.current = state

  const hydrate = useCallback(async (provider, requestAccounts = false) => {
    const accounts = await provider.send(
      requestAccounts ? 'eth_requestAccounts' : 'eth_accounts',
      [],
    )

    if (!accounts.length) {
      setState({ ...initialState, status: 'disconnected' })
      return
    }

    const signer = await provider.getSigner()
    const account = await signer.getAddress()
    const [network, balance] = await Promise.all([
      provider.getNetwork(),
      provider.getBalance(account),
    ])

    if (!activeRef.current) return

    setState({
      status: 'connected',
      account,
      chainId: Number(network.chainId),
      provider,
      signer,
      balance,
      error: null,
    })
  }, [])

  useEffect(() => {
    activeRef.current = true
    const ethereum = window.ethereum

    if (!ethereum) {
      setState({ ...initialState, status: 'missing' })
      return () => {
        activeRef.current = false
      }
    }

    const provider = new BrowserProvider(ethereum)

    hydrate(provider).catch((error) => {
      if (!activeRef.current) return
      setState({
        ...initialState,
        status: 'disconnected',
        error: humanizeError(error),
      })
    })

    const refresh = () => {
      if (!activeRef.current) return
      hydrate(new BrowserProvider(ethereum)).catch(() => {})
    }

    ethereum.on?.('accountsChanged', refresh)
    ethereum.on?.('chainChanged', refresh)

    return () => {
      activeRef.current = false
      ethereum.removeListener?.('accountsChanged', refresh)
      ethereum.removeListener?.('chainChanged', refresh)
    }
  }, [hydrate])

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setState({ ...initialState, status: 'missing' })
      return
    }

    setState((current) => ({
      ...current,
      status: 'connecting',
      error: null,
    }))

    try {
      await hydrate(new BrowserProvider(window.ethereum), true)
    } catch (error) {
      if (!activeRef.current) return
      setState({
        ...initialState,
        status: 'disconnected',
        error: humanizeError(error),
      })
    }
  }, [hydrate])

  const disconnect = useCallback(async () => {
    try {
      await window.ethereum?.request({
        method: 'wallet_revokePermissions',
        params: [{ eth_accounts: {} }],
      })
    } catch {
      // Some wallets do not support revoking permissions. Local disconnect is
      // still useful, and the next connect will request the account again.
    }

    setState({ ...initialState, status: 'disconnected' })
  }, [])

  const refreshBalance = useCallback(async () => {
    const { provider, account } = stateRef.current
    if (!provider || !account) return

    try {
      const balance = await provider.getBalance(account)
      setState((current) =>
        current.account === account ? { ...current, balance } : current,
      )
    } catch {
      // Keep the last known balance. The wallet will retry on focus.
    }
  }, [])

  useEffect(() => {
    if (state.status !== 'connected') return undefined

    const onFocus = () => refreshBalance()
    window.addEventListener('focus', onFocus)
    const interval = window.setInterval(refreshBalance, 30_000)

    return () => {
      window.removeEventListener('focus', onFocus)
      window.clearInterval(interval)
    }
  }, [state.status, refreshBalance])

  return {
    ...state,
    connect,
    disconnect,
    refreshBalance,
  }
}
