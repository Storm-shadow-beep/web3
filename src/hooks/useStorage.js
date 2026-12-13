import { useCallback, useEffect, useRef, useState } from 'react'
import { Contract, isAddress } from 'ethers'
import { contractConfig } from '../lib/config'
import { humanizeError } from '../lib/errors'

const emptyState = {
  loading: false,
  refreshing: false,
  message: null,
  checkedAt: null,
  missing: false,
  readError: null,
  tx: null,
  activity: [],
}

function addActivity(activity, entry) {
  return [entry, ...activity.filter((item) => item.hash !== entry.hash)].slice(0, 8)
}

export function useStorage({ provider, signer, account, chainId, onSuccess }) {
  const [state, setState] = useState(emptyState)
  const requestRef = useRef(0)
  const address = contractConfig.address
  const abi = contractConfig.abi
  const configValid = isAddress(address) && abi.length > 0

  const refresh = useCallback(async () => {
    if (!provider || !account) return

    const requestId = requestRef.current + 1
    requestRef.current = requestId

    setState((current) => ({
      ...current,
      loading: current.message === null,
      refreshing: current.message !== null,
      readError: null,
      missing: false,
    }))

    try {
      if (!configValid) {
        throw new Error('Contract address or ABI is missing. Check src/lib/config.js.')
      }

      const code = await provider.getCode(address)
      if (requestId !== requestRef.current) return

      if (code === '0x') {
        setState((current) => ({
          ...current,
          loading: false,
          refreshing: false,
          missing: true,
          message: null,
          checkedAt: Date.now(),
        }))
        return
      }

      const contract = new Contract(address, abi, provider)
      const message = await contract.getMessage()
      if (requestId !== requestRef.current) return

      setState((current) => ({
        ...current,
        loading: false,
        refreshing: false,
        message,
        checkedAt: Date.now(),
        missing: false,
        readError: null,
      }))
    } catch (error) {
      if (requestId !== requestRef.current) return
      setState((current) => ({
        ...current,
        loading: false,
        refreshing: false,
        readError: humanizeError(error),
      }))
    }
  }, [provider, account, address, abi, configValid])

  useEffect(() => {
    requestRef.current += 1
    setState(emptyState)

    if (provider && account) {
      refresh()
    }
  }, [provider, account, chainId, refresh])

  useEffect(() => {
    if (!provider || !account || !configValid) return undefined

    let contract
    try {
      contract = new Contract(address, abi, provider)
    } catch {
      return undefined
    }

    const handler = (newMessage, event) => {
      const hash = event?.log?.transactionHash

      setState((current) => {
        if (hash && current.tx?.hash === hash) {
          return { ...current, message: newMessage, checkedAt: Date.now() }
        }

        if (hash && current.activity.some((item) => item.hash === hash)) {
          return { ...current, message: newMessage, checkedAt: Date.now() }
        }

        const activity = hash
          ? addActivity(current.activity, {
              id: hash,
              hash,
              message: newMessage,
              at: Date.now(),
              kind: 'chain',
            })
          : current.activity

        return {
          ...current,
          message: newMessage,
          checkedAt: Date.now(),
          activity,
        }
      })
    }

    contract.on('MessageUpdated', handler)

    return () => {
      contract.off('MessageUpdated', handler)
    }
  }, [provider, account, chainId, address, abi, configValid])

  const setMessage = useCallback(
    async (rawMessage) => {
      const message = rawMessage.trim()
      if (!signer || !configValid || !message) return false

      setState((current) => ({
        ...current,
        tx: { status: 'signing', hash: null, error: null },
      }))

      try {
        const contract = new Contract(address, abi, signer)
        const tx = await contract.setMessage(message)

        setState((current) => ({
          ...current,
          tx: { status: 'pending', hash: tx.hash, error: null },
        }))

        const receipt = await tx.wait()

        let confirmedMessage = message
        for (const log of receipt.logs) {
          try {
            const parsed = contract.interface.parseLog(log)
            if (parsed?.name === 'MessageUpdated') {
              confirmedMessage = parsed.args.newMessage ?? parsed.args[0]
            }
          } catch {
            // Logs from other contracts in the same receipt are not ours.
          }
        }

        setState((current) => ({
          ...current,
          message: confirmedMessage,
          checkedAt: Date.now(),
          missing: false,
          tx: { status: 'success', hash: tx.hash, error: null },
          activity: addActivity(current.activity, {
            id: tx.hash,
            hash: tx.hash,
            message: confirmedMessage,
            at: Date.now(),
            kind: 'sent',
          }),
        }))

        onSuccess?.()
        return true
      } catch (error) {
        setState((current) => ({
          ...current,
          tx: {
            status: 'error',
            hash: current.tx?.hash ?? null,
            error: humanizeError(error),
          },
        }))
        return false
      }
    },
    [signer, address, abi, configValid, onSuccess],
  )

  const dismissTx = useCallback(() => {
    setState((current) => ({ ...current, tx: null }))
  }, [])

  return {
    ...state,
    address,
    configValid,
    refresh,
    setMessage,
    dismissTx,
  }
}
