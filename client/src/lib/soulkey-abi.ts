export const MetaTronSoulKeyABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "message",
        "type": "string"
      }
    ],
    "name": "AlignmentPulse",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "missionStatement",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "coherenceScore",
        "type": "uint256"
      }
    ],
    "name": "SoulKeyMinted",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "coherenceThreshold",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "creator",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "message",
        "type": "string"
      }
    ],
    "name": "emitAlignmentPulse",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "getSoulKey",
    "outputs": [
      {
        "components": [
          {
            "internalType": "address",
            "name": "owner",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "activationTime",
            "type": "uint256"
          },
          {
            "internalType": "string",
            "name": "missionStatement",
            "type": "string"
          },
          {
            "internalType": "uint256",
            "name": "coherenceScore",
            "type": "uint256"
          }
        ],
        "internalType": "struct MetaTronSoulKey.SoulKey",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_missionStatement",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "_coherenceScore",
        "type": "uint256"
      }
    ],
    "name": "mintSoulKey",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "soulKeys",
    "outputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "activationTime",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "missionStatement",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "coherenceScore",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;