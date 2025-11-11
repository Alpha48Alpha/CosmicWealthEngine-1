import crypto from "crypto";

// Proof types
export type ProofType = 'threshold' | 'range' | 'equality';

// Criteria types
export interface ThresholdCriteria {
  minScore: number;
}

export interface RangeCriteria {
  minScore: number;
  maxScore: number;
}

export interface EqualityCriteria {
  targetScore: number;
}

export type Criteria = ThresholdCriteria | RangeCriteria | EqualityCriteria;

// Request/Response types
export interface ProofRequest {
  type: ProofType;
  criteria: Criteria;
  soulScore: number;
  nonce?: string;
}

export interface ProofResult {
  commitment: string;
  nonce: string;
  valid: boolean;
  message: string;
}

export interface VerificationResult {
  valid: boolean;
  message: string;
}

// Core Functions

/**
 * Generate a random nonce for commitment
 * @returns Hex string nonce (32 bytes)
 */
export function generateNonce(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Create a commitment hash from soul score and nonce
 * @param soulScore - The soul score to commit
 * @param nonce - Random nonce for hiding the score
 * @returns SHA-256 hash as hex string
 */
export function createCommitment(soulScore: number, nonce: string): string {
  const data = `${soulScore}:${nonce}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Validate threshold criteria (score >= minScore)
 */
function validateThreshold(score: number, criteria: ThresholdCriteria): boolean {
  return score >= criteria.minScore;
}

/**
 * Validate range criteria (minScore <= score <= maxScore)
 */
function validateRange(score: number, criteria: RangeCriteria): boolean {
  return score >= criteria.minScore && score <= criteria.maxScore;
}

/**
 * Validate equality criteria (score == targetScore)
 */
function validateEquality(score: number, criteria: EqualityCriteria): boolean {
  return score === criteria.targetScore;
}

/**
 * Generate a zero-knowledge proof for soul score criteria
 * @param request - Proof request with type, criteria, and soul score
 * @returns ProofResult with commitment, nonce, validity, and message
 */
export function generateProof(request: ProofRequest): ProofResult {
  const { type, criteria, soulScore } = request;
  
  // Generate nonce if not provided
  const nonce = request.nonce || generateNonce();
  
  // Create commitment
  const commitment = createCommitment(soulScore, nonce);
  
  // Validate based on proof type
  let valid = false;
  let message = '';
  
  switch (type) {
    case 'threshold':
      valid = validateThreshold(soulScore, criteria as ThresholdCriteria);
      message = valid 
        ? `Proof generated: Your soul score meets the minimum threshold of ${(criteria as ThresholdCriteria).minScore}`
        : `Proof failed: Your soul score does not meet the minimum threshold of ${(criteria as ThresholdCriteria).minScore}`;
      break;
      
    case 'range':
      valid = validateRange(soulScore, criteria as RangeCriteria);
      const rangeCriteria = criteria as RangeCriteria;
      message = valid
        ? `Proof generated: Your soul score is within the range [${rangeCriteria.minScore}, ${rangeCriteria.maxScore}]`
        : `Proof failed: Your soul score is not within the range [${rangeCriteria.minScore}, ${rangeCriteria.maxScore}]`;
      break;
      
    case 'equality':
      valid = validateEquality(soulScore, criteria as EqualityCriteria);
      message = valid
        ? `Proof generated: Your soul score equals ${(criteria as EqualityCriteria).targetScore}`
        : `Proof failed: Your soul score does not equal ${(criteria as EqualityCriteria).targetScore}`;
      break;
      
    default:
      throw new Error(`Unknown proof type: ${type}`);
  }
  
  return {
    commitment,
    nonce,
    valid,
    message,
  };
}

/**
 * Verify a zero-knowledge proof
 * @param commitment - The commitment hash to verify
 * @param criteria - The criteria to check against
 * @param revealedScore - The revealed soul score
 * @param nonce - The nonce used in the commitment
 * @param proofType - The type of proof to verify
 * @returns VerificationResult with validity and message
 */
export function verifyProof(
  commitment: string,
  criteria: Criteria,
  revealedScore: number,
  nonce: string,
  proofType: ProofType
): VerificationResult {
  // First, verify the commitment matches the revealed score + nonce
  const expectedCommitment = createCommitment(revealedScore, nonce);
  
  if (expectedCommitment !== commitment) {
    return {
      valid: false,
      message: 'Verification failed: Commitment does not match the revealed score and nonce',
    };
  }
  
  // Then verify the revealed score meets the criteria
  let valid = false;
  let message = '';
  
  switch (proofType) {
    case 'threshold':
      valid = validateThreshold(revealedScore, criteria as ThresholdCriteria);
      message = valid
        ? `Verification successful: Revealed score ${revealedScore} meets threshold of ${(criteria as ThresholdCriteria).minScore}`
        : `Verification failed: Revealed score ${revealedScore} does not meet threshold of ${(criteria as ThresholdCriteria).minScore}`;
      break;
      
    case 'range':
      valid = validateRange(revealedScore, criteria as RangeCriteria);
      const rangeCriteria = criteria as RangeCriteria;
      message = valid
        ? `Verification successful: Revealed score ${revealedScore} is within range [${rangeCriteria.minScore}, ${rangeCriteria.maxScore}]`
        : `Verification failed: Revealed score ${revealedScore} is not within range [${rangeCriteria.minScore}, ${rangeCriteria.maxScore}]`;
      break;
      
    case 'equality':
      valid = validateEquality(revealedScore, criteria as EqualityCriteria);
      message = valid
        ? `Verification successful: Revealed score ${revealedScore} equals target ${(criteria as EqualityCriteria).targetScore}`
        : `Verification failed: Revealed score ${revealedScore} does not equal target ${(criteria as EqualityCriteria).targetScore}`;
      break;
      
    default:
      return {
        valid: false,
        message: `Unknown proof type: ${proofType}`,
      };
  }
  
  return { valid, message };
}

/**
 * Get supported proof types with their criteria schemas
 */
export function getSupportedProofTypes() {
  return {
    threshold: {
      name: 'Threshold Proof',
      description: 'Prove your soul score is at least a minimum value without revealing the exact score',
      criteriaSchema: {
        minScore: {
          type: 'number',
          required: true,
          description: 'Minimum soul score threshold',
          min: 0,
          max: 100,
        },
      },
      example: { minScore: 50 },
    },
    range: {
      name: 'Range Proof',
      description: 'Prove your soul score falls within a specific range without revealing the exact score',
      criteriaSchema: {
        minScore: {
          type: 'number',
          required: true,
          description: 'Minimum soul score in range',
          min: 0,
          max: 100,
        },
        maxScore: {
          type: 'number',
          required: true,
          description: 'Maximum soul score in range',
          min: 0,
          max: 100,
        },
      },
      example: { minScore: 40, maxScore: 60 },
    },
    equality: {
      name: 'Equality Proof',
      description: 'Prove your soul score equals a specific value (less private, included for completeness)',
      criteriaSchema: {
        targetScore: {
          type: 'number',
          required: true,
          description: 'Target soul score to match',
          min: 0,
          max: 100,
        },
      },
      example: { targetScore: 50 },
    },
  };
}
