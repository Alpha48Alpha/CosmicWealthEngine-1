import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { 
  METATRON_TOKEN_ABI, 
  WEALTH_REDISTRIBUTION_ABI,
  SOUL_ORACLE_ABI,
  METATRON_DAO_ABI,
  getContractAddresses 
} from '@/lib/contracts';
import { useToast } from '@/hooks/use-toast';

export function useMetaTronContracts() {
  const { address, chainId } = useAccount();
  const { toast } = useToast();
  const publicClient = usePublicClient();
  
  const contracts = chainId ? getContractAddresses(chainId) : getContractAddresses(11155111);

  // Check if contracts are deployed (not zero addresses)
  const isDeployed = (addr: string) => !!addr && addr !== "0x0000000000000000000000000000000000000000";

  // Read soul score
  const { data: soulScore } = useReadContract({
    address: contracts.token as `0x${string}`,
    abi: METATRON_TOKEN_ABI,
    functionName: 'soulScores',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isDeployed(contracts.token),
    },
  });

  // Read MTN balance
  const { data: mtnBalance } = useReadContract({
    address: contracts.token as `0x${string}`,
    abi: METATRON_TOKEN_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isDeployed(contracts.token),
    },
  });

  // Read current pool info
  const { data: poolInfo } = useReadContract({
    address: contracts.redistribution as `0x${string}`,
    abi: WEALTH_REDISTRIBUTION_ABI,
    functionName: 'currentPool',
    query: {
      enabled: isDeployed(contracts.redistribution),
    },
  });

  // Read time until next cycle
  const { data: timeUntilNext } = useReadContract({
    address: contracts.redistribution as `0x${string}`,
    abi: WEALTH_REDISTRIBUTION_ABI,
    functionName: 'timeUntilNextCycle',
    query: {
      enabled: isDeployed(contracts.redistribution),
    },
  });

  // Read cycle number
  const { data: cycleNumber } = useReadContract({
    address: contracts.redistribution as `0x${string}`,
    abi: WEALTH_REDISTRIBUTION_ABI,
    functionName: 'cycleNumber',
    query: {
      enabled: isDeployed(contracts.redistribution),
    },
  });

  // Deposit to pool
  const { 
    writeContract: depositToPool, 
    data: depositHash,
    isPending: isDepositing 
  } = useWriteContract();

  const { isLoading: isDepositConfirming } = useWaitForTransactionReceipt({
    hash: depositHash,
  });

  const handleDeposit = async (amount: string) => {
    try {
      await depositToPool({
        address: contracts.redistribution as `0x${string}`,
        abi: WEALTH_REDISTRIBUTION_ABI,
        functionName: 'depositToPool',
        value: parseEther(amount),
      });
      
      toast({
        title: "Deposit Initiated",
        description: `Depositing ${amount} ETH to redistribution pool...`,
      });
    } catch (error) {
      toast({
        title: "Deposit Failed",
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      });
    }
  };

  // Record contribution
  const { 
    writeContract: recordContribution,
    data: contributionHash,
    isPending: isRecording
  } = useWriteContract();

  const handleRecordContribution = async (
    type: string,
    description: string,
    value: number,
    ipfsHash: string
  ) => {
    try {
      await recordContribution({
        address: contracts.oracle as `0x${string}`,
        abi: SOUL_ORACLE_ABI,
        functionName: 'recordContribution',
        args: [type, description, BigInt(value), ipfsHash],
      });
      
      toast({
        title: "Contribution Recorded",
        description: "Your spiritual contribution has been recorded on-chain!",
      });
    } catch (error) {
      toast({
        title: "Recording Failed",
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      });
    }
  };

  // Create DAO proposal
  const {
    writeContract: createProposal,
    data: proposalHash,
    isPending: isCreatingProposal
  } = useWriteContract();

  const handleCreateProposal = async (description: string, pattern: string) => {
    try {
      await createProposal({
        address: contracts.dao as `0x${string}`,
        abi: METATRON_DAO_ABI,
        functionName: 'createProposal',
        args: [description, pattern],
      });
      
      toast({
        title: "Proposal Created",
        description: "Your DAO proposal has been submitted!",
      });
    } catch (error) {
      toast({
        title: "Proposal Failed", 
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      });
    }
  };

  // Vote on proposal
  const {
    writeContract: vote,
    data: voteHash,
    isPending: isVoting
  } = useWriteContract();

  const handleVote = async (proposalId: number, support: boolean) => {
    try {
      await vote({
        address: contracts.dao as `0x${string}`,
        abi: METATRON_DAO_ABI,
        functionName: 'vote',
        args: [BigInt(proposalId), support],
      });
      
      toast({
        title: "Vote Cast",
        description: `You voted ${support ? 'for' : 'against'} proposal #${proposalId}`,
      });
    } catch (error) {
      toast({
        title: "Vote Failed",
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      });
    }
  };

  return {
    // Contract addresses
    contracts,
    
    // Read data
    soulScore: soulScore ? Number(soulScore) : 0,
    mtnBalance: mtnBalance ? formatEther(mtnBalance as bigint) : "0",
    poolInfo: poolInfo && Array.isArray(poolInfo) ? {
      totalAmount: formatEther(poolInfo[0] as bigint),
      totalSoulScore: Number(poolInfo[1]),
      participantCount: Number(poolInfo[2]),
    } : poolInfo && typeof poolInfo === 'object' ? {
      totalAmount: formatEther((poolInfo as any).totalAmount || BigInt(0)),
      totalSoulScore: Number((poolInfo as any).totalSoulScore || 0),
      participantCount: Number((poolInfo as any).participantCount || 0),
    } : null,
    timeUntilNext: timeUntilNext ? Number(timeUntilNext.toString()) : 0,
    cycleNumber: cycleNumber ? Number(cycleNumber.toString()) : 1,
    
    // Write functions
    handleDeposit,
    handleRecordContribution,
    handleCreateProposal,
    handleVote,
    
    // Loading states
    isDepositing: isDepositing || isDepositConfirming,
    isRecording,
    isCreatingProposal,
    isVoting,
  };
}