# Silo — SimpleStorage wallet

A React + MetaMask frontend for the `SimpleStorage` contract in `storage.sol`.
It reads the message stored on-chain, writes a new one through a signed
transaction, and shows the live `MessageUpdated` event.

The UI follows a MetaMask-style wallet layout: network pill, account menu,
balance card, contract panel, and transaction/activity states. No seed phrase
or private key ever touches the app.

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually <http://localhost:5173>).

Production build:

```bash
npm run build
npm run preview
```

## Configuration

The app reads the contract details directly from the existing `.env` file:

```dotenv
Simple_Storage_Address=0x202b33d2bcFdd3a844507F00A9f4D444dEAf5450
ABI=[
  ...
]
```

`vite.config.js` extracts the multiline ABI with a JSON scanner because
`dotenv` cannot parse an unquoted multiline value followed by another variable.
To point the app somewhere else, either edit `.env` or set
`VITE_CONTRACT_ADDRESS` in your shell. Restart the dev server after changing
`.env`.

Only the address and ABI are sent to the browser. Never put a private key or
seed phrase in this file.

## Which network?

The address currently in `.env` is deployed on **Sepolia**. I verified it
against a public Sepolia RPC: it has bytecode, and its stored message is
currently empty. Connect MetaMask to Sepolia and the app will read and write
that contract.

The app uses whatever network MetaMask is currently on. The contract must be
deployed at `Simple_Storage_Address` **on that same network**.

- If you deployed with **Remix VM**, the contract only exists inside Remix's
  in-browser chain. MetaMask cannot reach it. Switch Remix's environment to
  **Injected Provider - MetaMask** (for example on Sepolia), deploy again, and
  put the new address in `.env`.
- If the contract is on a different testnet, connect MetaMask to that testnet.
  The app shows a clear "Contract not found on this network" state if the
  address has no bytecode there.
- Localhost chains (`31337`, `1337`) are recognised, but no block explorer link
  is shown for them.

## How it works

- **Connect** requests `eth_accounts` / `eth_requestAccounts` through
  `ethers.BrowserProvider`. Previously authorised accounts reconnect silently.
- **Read** calls `getMessage()` on the contract and confirms bytecode exists
  before showing the message.
- **Write** calls `setMessage(string)`. The UI tracks signing, pending, success,
  and rejection states, then reads the `MessageUpdated` event from the receipt.
- **Live updates** subscribe to `MessageUpdated` while the tab is open and also
  list session activity.
- **Account / chain changes** in MetaMask are handled without a page reload.

## Project layout

```text
storage.sol                 Solidity source from Remix
.env                        Contract address + ABI (not committed)
vite.config.js              Reads .env and injects the contract config
src/App.jsx                 App state and screen routing
src/hooks/useWallet.js      MetaMask connection, chain/account events, balance
src/hooks/useStorage.js     Contract reads, writes, events, activity
src/components/             Header, onboarding, dashboard, storage card, toast
src/styles.css              Design system and responsive layout
```

## Notes

- `storage.sol` originally had a stray `i` before the SPDX comment; it has been
  corrected so the file compiles cleanly.
- The UI caps messages at 500 characters before sending.
- Disconnect asks MetaMask to revoke the account permission, then clears local
  state. Some wallets do not support `wallet_revokePermissions`; the local
  disconnect still works.
- `npm audit` reports a `ws` advisory pulled in by `ethers`. It is a Node-side
  dependency of ethers and is not used by the browser app. Do not run
  `npm audit fix --force`, since it downgrades ethers to v5.
