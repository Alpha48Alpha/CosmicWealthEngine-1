import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { 
  Rocket, 
  CheckCircle2, 
  AlertCircle, 
  FileCode, 
  Shield, 
  Globe,
  ArrowRight,
  Loader2,
  Copy
} from 'lucide-react';

interface DeploymentStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
  gasEstimate?: string;
  txHash?: string;
}

interface DeploymentWizardProps {
  networkName: string;
  onDeploy: (contractName: string) => Promise<{ address: string; txHash: string }>;
  contracts: { [key: string]: string };
}

export function DeploymentWizard({ networkName, onDeploy, contracts }: DeploymentWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [deploymentResults, setDeploymentResults] = useState<{ [key: string]: { address: string; txHash: string } }>({});
  const [isDeploying, setIsDeploying] = useState(false);

  const steps: DeploymentStep[] = [
    {
      id: 'token',
      title: 'Deploy MetaTron Token',
      description: 'ERC20 token with soul score tracking',
      status: deploymentResults['MetaTronToken'] ? 'completed' : 'pending',
      gasEstimate: '0.02 ETH',
      txHash: deploymentResults['MetaTronToken']?.txHash,
    },
    {
      id: 'redistribution',
      title: 'Deploy Wealth Redistribution',
      description: 'Cosmic wealth redistribution mechanism',
      status: deploymentResults['WealthRedistribution'] ? 'completed' : 'pending',
      gasEstimate: '0.03 ETH',
      txHash: deploymentResults['WealthRedistribution']?.txHash,
    },
    {
      id: 'oracle',
      title: 'Deploy Soul Oracle',
      description: 'Soul alignment calculation system',
      status: deploymentResults['SoulOracle'] ? 'completed' : 'pending',
      gasEstimate: '0.02 ETH',
      txHash: deploymentResults['SoulOracle']?.txHash,
    },
    {
      id: 'dao',
      title: 'Deploy MetaTron DAO',
      description: 'Decentralized governance system',
      status: deploymentResults['MetaTronDAO'] ? 'completed' : 'pending',
      gasEstimate: '0.04 ETH',
      txHash: deploymentResults['MetaTronDAO']?.txHash,
    },
    {
      id: 'treasury',
      title: 'Deploy Treasury',
      description: 'Community treasury management',
      status: deploymentResults['MetaTronTreasury'] ? 'completed' : 'pending',
      gasEstimate: '0.02 ETH',
      txHash: deploymentResults['MetaTronTreasury']?.txHash,
    },
    {
      id: 'wellbeing',
      title: 'Deploy Well-Being Fund',
      description: 'Well-being distribution mechanism',
      status: deploymentResults['WellBeingFund'] ? 'completed' : 'pending',
      gasEstimate: '0.02 ETH',
      txHash: deploymentResults['WellBeingFund']?.txHash,
    },
  ];

  const handleDeployNext = async () => {
    if (currentStep >= steps.length) return;
    
    const step = steps[currentStep];
    const contractName = step.title.replace('Deploy ', '').replace(' ', '');
    
    setIsDeploying(true);
    
    try {
      toast({
        title: 'Deploying Contract',
        description: `Deploying ${step.title} to ${networkName}...`,
      });
      
      const result = await onDeploy(contractName);
      
      setDeploymentResults(prev => ({
        ...prev,
        [contractName]: result,
      }));
      
      toast({
        title: 'Deployment Successful',
        description: `${step.title} deployed at ${result.address.slice(0, 10)}...`,
      });
      
      setCurrentStep(prev => prev + 1);
    } catch (error: any) {
      toast({
        title: 'Deployment Failed',
        description: error.message || 'Failed to deploy contract',
        variant: 'destructive',
      });
    } finally {
      setIsDeploying(false);
    }
  };

  const handleDeployAll = async () => {
    for (let i = currentStep; i < steps.length; i++) {
      await handleDeployNext();
    }
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast({
      title: 'Address Copied',
      description: 'Contract address copied to clipboard',
    });
  };

  const progress = (currentStep / steps.length) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Rocket className="h-5 w-5" />
          Deployment Wizard
        </CardTitle>
        <CardDescription>
          Deploy all MetaTron smart contracts to {networkName}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{currentStep} of {steps.length} contracts deployed</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Deployment Steps */}
        <div className="space-y-3">
          {steps.map((step, index) => {
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            const contractKey = step.title.replace('Deploy ', '').replace(' ', '');
            const deploymentResult = deploymentResults[contractKey];
            
            return (
              <div
                key={step.id}
                className={`p-4 rounded-lg border ${
                  isActive ? 'border-primary bg-primary/5' : 
                  isCompleted ? 'border-green-500/50 bg-green-500/5' : 
                  'border-muted'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <div className="mt-1">
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : isActive && isDeploying ? (
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      ) : (
                        <div className={`h-5 w-5 rounded-full border-2 ${
                          isActive ? 'border-primary' : 'border-muted-foreground'
                        }`} />
                      )}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-medium">{step.title}</h4>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                      {step.gasEstimate && !isCompleted && (
                        <p className="text-xs text-muted-foreground">
                          Estimated gas: {step.gasEstimate}
                        </p>
                      )}
                      {deploymentResult && (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono">
                              {deploymentResult.address}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-1"
                              onClick={() => copyAddress(deploymentResult.address)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          {deploymentResult.txHash && (
                            <p className="text-xs text-muted-foreground">
                              Tx: {deploymentResult.txHash.slice(0, 10)}...
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    {isCompleted && (
                      <Badge variant="default" className="bg-green-500">
                        Deployed
                      </Badge>
                    )}
                    {isActive && !isDeploying && (
                      <Button
                        size="sm"
                        onClick={handleDeployNext}
                        data-testid={`button-deploy-${step.id}`}
                      >
                        Deploy
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(0)}
            disabled={currentStep === 0 || isDeploying}
            data-testid="button-reset-wizard"
          >
            Reset
          </Button>
          <Button
            onClick={handleDeployAll}
            disabled={currentStep >= steps.length || isDeploying}
            data-testid="button-deploy-all"
          >
            {isDeploying ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Deploying...
              </>
            ) : (
              <>
                Deploy All Remaining
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Completion Message */}
        {currentStep >= steps.length && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertTitle>All Contracts Deployed!</AlertTitle>
            <AlertDescription>
              All MetaTron smart contracts have been successfully deployed to {networkName}.
              You can now proceed with token minting and configuration.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}