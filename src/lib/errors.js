export function humanizeError(error) {
  const message =
    error?.shortMessage || error?.reason || error?.message || 'Something went wrong.'
  const code = error?.code ?? error?.info?.error?.code

  if (code === 4001 || /user rejected|denied transaction|rejected the request/i.test(message)) {
    return 'Request rejected in your wallet.'
  }

  if (/insufficient funds/i.test(message)) {
    return 'Not enough funds to cover gas on this network.'
  }

  if (/could not detect network|failed to fetch|network error/i.test(message)) {
    return 'Could not reach the network. Check your RPC connection and try again.'
  }

  return message.length > 180 ? `${message.slice(0, 177)}…` : message
}
