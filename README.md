# Mythforge
A 3D guardian arena for AI Arcade on KUB Chain.

## Play
Serve this folder with a static web server. Open index.html for free play, ?quiz for the quiz and ?mainnet for wallet play. Use Quick fight to skip the quiz. On a phone, landscape works best. Use WASD to move, J K L to attack, Shift to dash, Space to guard and U for Nova after three hits.

## Source
The readable game module, Three.js and embedded assets are in index.html. Search for function match( for combat and function kubMenu( for wallet play. See contracts for Solidity and Sun-Halo-proof.md for mainnet evidence. Only the guardian binding and daily seed from Eclipse.sol are used in this arena. Its score puzzle is separate. No on-chain arena scoring is claimed.

The original 3D prototype and artwork predate AI Arcade. Event work includes KUB integration, Solana equipment, survival mode, touch controls and the pass prototype. The 30-second preview is free. Season 01 sales are disabled until deployment. XP stays on the device. Solana verification needs RPC access. No wallet is needed for the demo.

## Tests
Use Node 24 with @playwright/test, Chrome, solc 0.8.30, ethers 6 and ganache 7. Run pass-test.cjs from contracts. Browser tests expect the site in a site subfolder of the working directory. The event test simulates the KUB account. Never use simulated results for transaction proof.
