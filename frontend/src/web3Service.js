import Web3 from "web3";

// 1. TipJar ABI (Sourced from artifacts/contracts/TipJar.sol/TipJar.json)
export const TIPJAR_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "from", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "name", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "message", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "NewTip",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "getTips",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "tipper", "type": "address" },
          { "internalType": "string", "name": "name", "type": "string" },
          { "internalType": "string", "name": "message", "type": "string" },
          { "internalType": "uint256", "name": "amount", "type": "uint256" }
        ],
        "internalType": "struct TipJar.Tip[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      { "internalType": "address payable", "name": "", "type": "address" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_name", "type": "string" },
      { "internalType": "string", "name": "_message", "type": "string" }
    ],
    "name": "sendTip",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ],
    "name": "tips",
    "outputs": [
      { "internalType": "address", "name": "tipper", "type": "address" },
      { "internalType": "string", "name": "name", "type": "string" },
      { "internalType": "string", "name": "message", "type": "string" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

// 2. Environment Variables
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS; // [cite: 781-782]
const SEPOLIA_RPC = import.meta.env.VITE_SEPOLIA_RPC || 'https://rpc.sepolia.org'; // [cite: 783]

// 3. Read-only Web3 instance (uses public RPC)
export const web3 = new Web3(SEPOLIA_RPC); // [cite: 786-787]

// 4. Read-only contract instance
export const tipJarContract = new web3.eth.Contract(
  TIPJAR_ABI,
  CONTRACT_ADDRESS
); // [cite: 789-794]

// 5. Connect MetaMask and return signer web3 + account
export async function connectWallet() { // [cite: 799]
  if (!window.ethereum) { // [cite: 800]
    throw new Error("MetaMask not installed. Please install it first."); // [cite: 801]
  }

  // Request wallet access - MetaMask pops up
  const accounts = await window.ethereum.request({
    method: "eth_requestAccounts",
  }); // [cite: 806-808]
  
  const account = accounts[0]; // [cite: 810]
  const mmWeb3 = new Web3(window.ethereum); // [cite: 812]

  // Make sure user is on Sepolia (chain ID 11155111 = 0xAA36A7)
  const chainId = await mmWeb3.eth.getChainId(); // [cite: 814-815]
  
  if (chainId !== 11155111n) { // [cite: 816]
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xAA36A7" }],
      }); // [cite: 823-826]
    } catch (e) {
      throw new Error("Please switch MetaMask to Sepolia Testnet."); // [cite: 828]
    }
  }

  return { mmWeb3, account }; // [cite: 830]
}

// 6. Get a write-enabled contract instance
export function getWriteContract(mmWeb3) {
  return new mmWeb3.eth.Contract(TIPJAR_ABI, CONTRACT_ADDRESS); // [cite: 832-834]
}

// 7. Fetch past events (Updated for the NewTip event)
export async function fetchEvents() {
  const events = await tipJarContract.getPastEvents(
    "NewTip",
    { fromBlock: 0, toBlock: 'latest' }
  );
  
  return events.map(e => ({
    from: e.returnValues.from,
    name: e.returnValues.name,
    message: e.returnValues.message,
    amount: e.returnValues.amount.toString(),
    block: e.blockNumber.toString(),
  }));
}