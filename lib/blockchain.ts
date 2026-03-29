import { sha256 } from "@noble/hashes/sha256";
import { sha512 } from "@noble/hashes/sha512";
import { hmac } from "@noble/hashes/hmac";
import { bytesToHex } from "@noble/hashes/utils";

export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  timestamp: number;
  data?: string;
  signature?: string;
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  hash: string;
  nonce: number;
  merkleRoot: string;
  difficulty: number;
}

export interface BlockIssue {
  blockIndex: number;
  type: "HASH_MISMATCH" | "CHAIN_BROKEN" | "MERKLE_INVALID" | "DIFFICULTY_FAILED";
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: BlockIssue[];
}

export function hash256(data: string): string {
  return bytesToHex(sha256(new TextEncoder().encode(data)));
}

export function hash512(data: string): string {
  return bytesToHex(sha512(new TextEncoder().encode(data)));
}

export function signData(data: string, secret: string): string {
  const key = new TextEncoder().encode(secret);
  const msg = new TextEncoder().encode(data);
  return bytesToHex(hmac(sha256, key, msg));
}

export function doubleHash256(data: string): string {
  const first = sha256(new TextEncoder().encode(data));
  return bytesToHex(sha256(first));
}

export function buildMerkleTree(transactions: Transaction[]): { root: string; layers: string[][] } {
  if (transactions.length === 0) return { root: hash256("empty_block"), layers: [] };
  const leaves = transactions.map((tx) => hash256(JSON.stringify(tx)));
  const layers: string[][] = [leaves];
  let current = leaves;
  while (current.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < current.length; i += 2) {
      const left = current[i];
      const right = current[i + 1] ?? left;
      next.push(hash256(left + right));
    }
    layers.push(next);
    current = next;
  }
  return { root: current[0], layers };
}

export function computeBlockHash(block: Omit<Block, "hash">): string {
  const content = JSON.stringify({
    index: block.index,
    timestamp: block.timestamp,
    previousHash: block.previousHash,
    merkleRoot: block.merkleRoot,
    nonce: block.nonce,
    difficulty: block.difficulty,
  });
  return doubleHash256(content);
}

export function mineBlock(blockData: Omit<Block, "hash" | "nonce">, difficulty: number): { block: Block; attempts: number } {
  const prefix = "0".repeat(difficulty);
  let nonce = 0;
  let hash = "";
  while (true) {
    hash = computeBlockHash({ ...blockData, nonce, difficulty });
    if (hash.startsWith(prefix)) break;
    nonce++;
    if (nonce > 2_000_000) break;
  }
  return { block: { ...blockData, nonce, hash, difficulty }, attempts: nonce };
}

export class Blockchain {
  chain: Block[];
  difficulty: number;
  pendingTransactions: Transaction[];
  private _secret: string;

  constructor(difficulty = 2) {
    this.difficulty = difficulty;
    this.pendingTransactions = [];
    this._secret = "blockchain-noble-secret";
    this.chain = [this._createGenesisBlock()];
  }

  private _createGenesisBlock(): Block {
    const data: Omit<Block, "hash" | "nonce"> = {
      index: 0,
      timestamp: new Date("2024-01-01T00:00:00Z").getTime(),
      transactions: [],
      previousHash: "0".repeat(64),
      merkleRoot: hash256("genesis"),
      difficulty: this.difficulty,
    };
    const { block } = mineBlock(data, this.difficulty);
    return block;
  }

  getLatestBlock(): Block { return this.chain[this.chain.length - 1]; }

  createTransaction(from: string, to: string, amount: number, data?: string): Transaction {
    const tx: Transaction = { id: hash256(`${from}${to}${amount}${Date.now()}${Math.random()}`).slice(0, 16), from, to, amount, timestamp: Date.now(), data };
    tx.signature = signData(JSON.stringify(tx), this._secret);
    return tx;
  }

  addTransactionToPending(tx: Transaction): void { this.pendingTransactions.push(tx); }

  minePendingTransactions(): Block {
    const { root: merkleRoot } = buildMerkleTree(this.pendingTransactions);
    const blockData: Omit<Block, "hash" | "nonce"> = {
      index: this.chain.length,
      timestamp: Date.now(),
      transactions: [...this.pendingTransactions],
      previousHash: this.getLatestBlock().hash,
      merkleRoot,
      difficulty: this.difficulty,
    };
    const { block } = mineBlock(blockData, this.difficulty);
    this.chain.push(block);
    this.pendingTransactions = [];
    return block;
  }

  validate(): ValidationResult {
    const issues: BlockIssue[] = [];
    for (let i = 1; i < this.chain.length; i++) {
      const block = this.chain[i];
      const prev = this.chain[i - 1];
      const recomputed = computeBlockHash({ index: block.index, timestamp: block.timestamp, transactions: block.transactions, previousHash: block.previousHash, merkleRoot: block.merkleRoot, nonce: block.nonce, difficulty: block.difficulty });
      if (block.hash !== recomputed) issues.push({ blockIndex: i, type: "HASH_MISMATCH", message: `Block #${i}: hash tampered. Stored: ${block.hash.slice(0, 12)}... Computed: ${recomputed.slice(0, 12)}...` });
      if (block.previousHash !== prev.hash) issues.push({ blockIndex: i, type: "CHAIN_BROKEN", message: `Block #${i}: broken chain link to Block #${i - 1}` });
      const { root } = buildMerkleTree(block.transactions);
      if (root !== block.merkleRoot) issues.push({ blockIndex: i, type: "MERKLE_INVALID", message: `Block #${i}: Merkle root mismatch — transaction data altered` });
      if (!block.hash.startsWith("0".repeat(block.difficulty))) issues.push({ blockIndex: i, type: "DIFFICULTY_FAILED", message: `Block #${i}: Proof-of-Work invalid` });
    }
    return { valid: issues.length === 0, issues };
  }

  tamperTransaction(blockIndex: number, txIndex: number, newAmount: number): void {
    if (blockIndex > 0 && blockIndex < this.chain.length) {
      const block = this.chain[blockIndex];
      if (block.transactions[txIndex]) {
        block.transactions[txIndex] = { ...block.transactions[txIndex], amount: newAmount };
      }
    }
  }

  tamperBlockData(blockIndex: number): void {
    if (blockIndex > 0 && blockIndex < this.chain.length) {
      this.chain[blockIndex].transactions.push({ id: "FAKE_TX_INJECT", from: "ATTACKER", to: "ATTACKER_WALLET", amount: 999999, timestamp: Date.now(), signature: "FORGED_SIGNATURE" });
    }
  }

  clone(): Blockchain {
    const c = new Blockchain(this.difficulty);
    c.chain = JSON.parse(JSON.stringify(this.chain));
    return c;
  }
}

export function seedBlockchain(): Blockchain {
  const bc = new Blockchain(2);
  bc.addTransactionToPending(bc.createTransaction("Alice", "Bob", 50, "Payment for services"));
  bc.addTransactionToPending(bc.createTransaction("Carol", "Dave", 120, "Escrow release"));
  bc.minePendingTransactions();
  bc.addTransactionToPending(bc.createTransaction("Bob", "Eve", 30, "Subscription fee"));
  bc.addTransactionToPending(bc.createTransaction("Dave", "Alice", 75, "Refund"));
  bc.addTransactionToPending(bc.createTransaction("Eve", "Carol", 200, "Asset transfer"));
  bc.minePendingTransactions();
  bc.addTransactionToPending(bc.createTransaction("Alice", "Carol", 90));
  bc.addTransactionToPending(bc.createTransaction("Bob", "Dave", 45, "Invoice #1042"));
  bc.minePendingTransactions();
  return bc;
}

export function formatHash(hash: string, short = false): string {
  if (short) return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
  return hash;
}
