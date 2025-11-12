import { encodeFunctionData, decodeFunctionData, parseAbiItem } from 'viem';

// ABI fragments for encoding function calls
const TREASURY_ABI = [
  "function distribute(address token, address recipient, uint256 amount)",
] as const;

const WELLBEING_ABI = [
  "function configure(uint16 budgetBps, uint256 minReward, uint256 maxReward)",
] as const;

export function encodeDistribute(token: string, recipient: string, amount: string): string {
  return encodeFunctionData({
    abi: [parseAbiItem(TREASURY_ABI[0])],
    functionName: "distribute",
    args: [token as `0x${string}`, recipient as `0x${string}`, BigInt(amount)],
  });
}

export function encodeConfigureWellbeing(
  budgetBps: number,
  minReward: string,
  maxReward: string
): string {
  return encodeFunctionData({
    abi: [parseAbiItem(WELLBEING_ABI[0])],
    functionName: "configure",
    args: [budgetBps, BigInt(minReward), BigInt(maxReward)],
  });
}

export function decodeProposal(calldata: string, signature: string): any {
  try {
    const abiItem = parseAbiItem(`function ${signature}`);
    const functionName = signature.split("(")[0];
    
    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: calldata as `0x${string}`,
    });
    
    return {
      functionName,
      args: decoded.args,
    };
  } catch (error) {
    console.error("Error decoding proposal:", error);
    return null;
  }
}

// Helper function to encode generic function calls
export function encodeGenericFunction(
  signature: string,
  args: any[]
): string {
  try {
    const abiItem = parseAbiItem(`function ${signature}`);
    const functionName = signature.split("(")[0];
    
    return encodeFunctionData({
      abi: [abiItem],
      functionName,
      args,
    });
  } catch (error) {
    console.error("Error encoding function:", error);
    return "0x";
  }
}

// Helper to validate Ethereum address
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Helper to format calldata for display
export function formatCalldata(calldata: string, maxLength: number = 10): string {
  if (calldata.length <= maxLength) return calldata;
  return `${calldata.slice(0, maxLength)}...`;
}