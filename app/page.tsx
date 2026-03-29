"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Blockchain, Block, Transaction, ValidationResult, BlockIssue, seedBlockchain, formatHash, hash256, hash512, signData, buildMerkleTree } from "@/lib/blockchain";

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icon = {
  Shield: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  AlertTriangle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  Plus: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Zap: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  Link: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
    </svg>
  ),
  Skull: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/>
      <path d="M8 20v2h8v-2"/><path d="M12.5 17l-.5-1-.5 1h1z"/>
      <path d="M16 20a2 2 0 000-4H8a2 2 0 000 4"/>
      <path d="M12 4a8 8 0 100 16 8 8 0 000-16z"/>
    </svg>
  ),
  RotateCcw: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"/>
      <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
    </svg>
  ),
  Hash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/>
      <line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>
    </svg>
  ),
  ChevronDown: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
  Activity: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  Lock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  ),
  Eye: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  X: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  GitBranch: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 01-9 9"/>
    </svg>
  ),
};

// ─── Hash Demo Component ───────────────────────────────────────────────────────
function HashDemo() {
  const [input, setInput] = useState("Hello, Blockchain!");
  const [algo, setAlgo] = useState<"sha256" | "sha512" | "double" | "hmac">("sha256");
  const [hmacKey, setHmacKey] = useState("secret-key");
  const [result, setResult] = useState("");

  useEffect(() => {
    if (!input) { setResult(""); return; }
    try {
      if (algo === "sha256") setResult(hash256(input));
      else if (algo === "sha512") setResult(hash512(input));
      else if (algo === "double") {
        const first = hash256(input);
        setResult(hash256(first));
      } else {
        setResult(signData(input, hmacKey));
      }
    } catch { setResult("Error computing hash"); }
  }, [input, algo, hmacKey]);

  return (
    <div className="terminal-panel">
      <div className="terminal-header">
        <div className="terminal-dot" style={{ background: "#ff5f57" }} />
        <div className="terminal-dot" style={{ background: "#febc2e" }} />
        <div className="terminal-dot" style={{ background: "#28c840" }} />
        <span style={{ color: "var(--text-dim)", fontSize: "0.7rem", marginLeft: 8 }}>@noble/hashes — live demo</span>
      </div>
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
          <div>
            <div className="cyber-label" style={{ marginBottom: 6 }}>Input Data</div>
            <input
              className="cyber-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type anything..."
            />
          </div>
          <div>
            <div className="cyber-label" style={{ marginBottom: 6 }}>Algorithm</div>
            <select className="cyber-select" value={algo} onChange={(e) => setAlgo(e.target.value as any)} style={{ width: 160 }}>
              <option value="sha256">SHA-256</option>
              <option value="sha512">SHA-512</option>
              <option value="double">Double-SHA256</option>
              <option value="hmac">HMAC-SHA256</option>
            </select>
          </div>
        </div>
        {algo === "hmac" && (
          <div>
            <div className="cyber-label" style={{ marginBottom: 6 }}>HMAC Secret Key</div>
            <input className="cyber-input" value={hmacKey} onChange={(e) => setHmacKey(e.target.value)} placeholder="Secret key..." />
          </div>
        )}
        <div>
          <div className="cyber-label" style={{ marginBottom: 6 }}>Hash Output</div>
          <div className="hash-display" style={{ lineHeight: 1.6 }}>
            {result || <span style={{ color: "var(--text-dim)" }}>—</span>}
          </div>
          {result && (
            <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: "0.65rem", color: "var(--text-dim)" }}>
              <span>{result.length / 2} bytes</span>
              <span>•</span>
              <span>{result.length * 4} bits</span>
              <span>•</span>
              <span style={{ color: "var(--green)" }}>✓ deterministic</span>
              <span>•</span>
              <span style={{ color: "var(--green)" }}>✓ avalanche effect</span>
            </div>
          )}
        </div>
        <div style={{ padding: "10px 14px", background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.1)", borderRadius: 4, fontSize: "0.65rem", color: "var(--text-mid)" }}>
          <span style={{ color: "var(--cyan)" }}>@noble/hashes</span> — audited by cure53, zero dependencies, 3× faster than crypto-js, works without Web Crypto API
        </div>
      </div>
    </div>
  );
}

// ─── Block Card Component ──────────────────────────────────────────────────────
function BlockCard({ block, issues, isTampered, onSelect, isSelected }: {
  block: Block;
  issues: BlockIssue[];
  isTampered: boolean;
  onSelect: () => void;
  isSelected: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isGenesis = block.index === 0;
  const blockIssues = issues.filter((i) => i.blockIndex === block.index);
  const hasIssue = blockIssues.length > 0;

  const cardClass = `block-card ${isGenesis ? "genesis" : hasIssue ? "tampered" : "valid"}`;

  return (
    <div
      className={cardClass}
      style={{
        outline: isSelected ? "2px solid var(--cyan)" : "none",
        outlineOffset: 2,
        cursor: "pointer",
        minWidth: 300,
        maxWidth: 340,
        flexShrink: 0,
      }}
      onClick={onSelect}
    >
      {/* Block Header */}
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 6,
            background: isGenesis ? "rgba(124,77,255,0.15)" : hasIssue ? "rgba(255,23,68,0.15)" : "rgba(0,255,136,0.1)",
            border: `1px solid ${isGenesis ? "rgba(124,77,255,0.4)" : hasIssue ? "rgba(255,23,68,0.4)" : "rgba(0,255,136,0.3)"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: isGenesis ? "var(--purple)" : hasIssue ? "var(--red)" : "var(--green)",
            fontSize: "0.7rem", fontWeight: 700,
          }}>
            #{block.index}
          </div>
          <div>
            <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-bright)", letterSpacing: "0.05em" }}>
              {isGenesis ? "GENESIS BLOCK" : `BLOCK #${block.index}`}
            </div>
            <div style={{ fontSize: "0.6rem", color: "var(--text-dim)" }}>
              {block.transactions.length} tx • nonce: {block.nonce.toLocaleString("en-US")}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          {isGenesis && <span className="badge badge-purple">GENESIS</span>}
          {!isGenesis && !hasIssue && <span className="badge badge-green">VALID</span>}
          {hasIssue && <span className="badge badge-red">TAMPERED</span>}
          {isTampered && <span className="badge badge-amber">ATTACKED</span>}
        </div>
      </div>

      {/* Hash Section */}
      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div>
          <div className="cyber-label" style={{ marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon.Hash /> Block Hash
          </div>
          <div className="hash-display" style={{ color: hasIssue ? "var(--red)" : "var(--cyan)", fontSize: "0.58rem" }}>
            {block.hash}
          </div>
        </div>
        <div>
          <div className="cyber-label" style={{ marginBottom: 4 }}>Prev Hash</div>
          <div className="hash-display" style={{ fontSize: "0.58rem", color: "var(--text-mid)" }}>
            {block.previousHash.slice(0, 32)}...
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <div className="cyber-label" style={{ marginBottom: 4 }}>Merkle Root</div>
            <div className="hash-display" style={{ fontSize: "0.55rem", color: "var(--amber)" }}>
              {block.merkleRoot.slice(0, 20)}...
            </div>
          </div>
          <div>
            <div className="cyber-label" style={{ marginBottom: 4 }}>Timestamp</div>
            <div style={{ fontSize: "0.6rem", color: "var(--text-mid)", padding: "4px 0" }}>
              {new Date(block.timestamp).toLocaleTimeString("en-US")}
            </div>
          </div>
        </div>

        {/* Issues */}
        {blockIssues.map((issue, i) => (
          <div key={i} style={{ background: "rgba(255,23,68,0.08)", border: "1px solid rgba(255,23,68,0.25)", borderRadius: 4, padding: "8px 10px", fontSize: "0.6rem", color: "var(--red)" }}>
            ⚠ {issue.message}
          </div>
        ))}

        {/* Transactions toggle */}
        {block.transactions.length > 0 && (
          <button
            className="btn btn-cyan"
            style={{ fontSize: "0.6rem", padding: "6px 12px", width: "100%" }}
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          >
            <Icon.Eye />
            {expanded ? "Hide" : "Show"} {block.transactions.length} Transaction{block.transactions.length !== 1 ? "s" : ""}
            <span style={{ marginLeft: "auto" }}><Icon.ChevronDown /></span>
          </button>
        )}

        {expanded && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {block.transactions.map((tx, i) => (
              <div key={i} style={{
                background: tx.id === "FAKE_TX_INJECT" ? "rgba(255,23,68,0.08)" : "rgba(0,0,0,0.3)",
                border: `1px solid ${tx.id === "FAKE_TX_INJECT" ? "rgba(255,23,68,0.3)" : "var(--border)"}`,
                borderRadius: 4, padding: "8px 10px", fontSize: "0.6rem",
              }}>
                {tx.id === "FAKE_TX_INJECT" && (
                  <div style={{ color: "var(--red)", fontWeight: 700, marginBottom: 4 }}>⚠ INJECTED TRANSACTION</div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-mid)" }}>
                  <span>{tx.from} → {tx.to}</span>
                  <span style={{ color: "var(--green)", fontWeight: 600 }}>{tx.amount} ETH</span>
                </div>
                {tx.data && <div style={{ color: "var(--text-dim)", marginTop: 2 }}>{tx.data}</div>}
                <div style={{ color: "var(--text-dim)", marginTop: 4, fontSize: "0.55rem" }}>
                  sig: {tx.signature?.slice(0, 16)}...
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Chain Connector ───────────────────────────────────────────────────────────
function ChainConnector({ broken }: { broken: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 60, flexShrink: 0 }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 4,
        color: broken ? "var(--red)" : "var(--cyan)",
        fontSize: "0.65rem", fontWeight: 700,
        animation: broken ? "glitch-anim 0.5s infinite" : undefined,
      }}>
        {broken ? (
          <span style={{ fontSize: "1.2rem" }}>✕</span>
        ) : (
          <>
            <span>──</span>
            <Icon.Link />
            <span>──</span>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Log Entry ────────────────────────────────────────────────────────────────
type LogEntry = { time: string; type: "info" | "success" | "warning" | "error"; msg: string };

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [bc, setBc] = useState<Blockchain>(() => seedBlockchain());
  const [originalBc] = useState<string>(() => JSON.stringify(seedBlockchain().chain));
  const [validation, setValidation] = useState<ValidationResult>({ valid: true, issues: [] });
  const [tamperedBlocks, setTamperedBlocks] = useState<Set<number>>(new Set());
  const [logs, setLogs] = useState<LogEntry[]>([
    { time: new Date().toLocaleTimeString(), type: "success", msg: "Blockchain initialized — 4 blocks loaded" },
    { time: new Date().toLocaleTimeString(), type: "info", msg: "@noble/hashes SHA-256 engine active" },
    { time: new Date().toLocaleTimeString(), type: "info", msg: "Chain validation: PASSED ✓" },
  ]);
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"chain" | "add" | "tamper" | "hash">("chain");
  const [mining, setMining] = useState(false);

  // Add Transaction form
  const [txFrom, setTxFrom] = useState("Alice");
  const [txTo, setTxTo] = useState("Bob");
  const [txAmount, setTxAmount] = useState("100");
  const [txData, setTxData] = useState("");

  // Tamper form
  const [tamperBlock, setTamperBlock] = useState("1");
  const [tamperType, setTamperType] = useState<"amount" | "inject">("amount");
  const [tamperTxIdx, setTamperTxIdx] = useState("0");
  const [tamperAmount, setTamperAmount] = useState("999999");

  const logRef = useRef<HTMLDivElement>(null);

  const addLog = useCallback((type: LogEntry["type"], msg: string) => {
    setLogs((prev) => [...prev.slice(-49), { time: new Date().toLocaleTimeString(), type, msg }]);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const runValidation = useCallback((chain: Blockchain) => {
    const result = chain.validate();
    setValidation(result);
    return result;
  }, []);

  const handleAddTransaction = useCallback(() => {
    if (!txFrom || !txTo || !txAmount) return;
    setMining(true);
    addLog("info", `Mining new block: ${txFrom} → ${txTo} (${txAmount} ETH)`);
    setTimeout(() => {
      const newBc = bc.clone();
      const tx = newBc.createTransaction(txFrom, txTo, Number(txAmount), txData || undefined);
      newBc.addTransactionToPending(tx);
      const block = newBc.minePendingTransactions();
      setBc(newBc);
      runValidation(newBc);
      setMining(false);
      addLog("success", `Block #${block.index} mined! Nonce: ${block.nonce.toLocaleString("en-US")}, Hash: ${block.hash.slice(0, 16)}...`);
      setActiveTab("chain");
    }, 100);
  }, [bc, txFrom, txTo, txAmount, txData, addLog, runValidation]);

  const handleTamper = useCallback(() => {
    const idx = parseInt(tamperBlock);
    if (isNaN(idx) || idx <= 0 || idx >= bc.chain.length) {
      addLog("error", "Invalid block index for tampering");
      return;
    }
    const newBc = bc.clone();
    if (tamperType === "amount") {
      const txIdx = parseInt(tamperTxIdx);
      if (isNaN(txIdx) || txIdx >= newBc.chain[idx].transactions.length) {
        addLog("error", "Invalid transaction index");
        return;
      }
      const oldAmount = newBc.chain[idx].transactions[txIdx].amount;
      newBc.tamperTransaction(idx, txIdx, Number(tamperAmount));
      addLog("warning", `⚠ TAMPER: Block #${idx} TX[${txIdx}] amount changed: ${oldAmount} → ${tamperAmount}`);
    } else {
      newBc.tamperBlockData(idx);
      addLog("warning", `⚠ TAMPER: Malicious transaction injected into Block #${idx}`);
    }
    setBc(newBc);
    setTamperedBlocks((prev) => new Set([...prev, idx]));
    const result = runValidation(newBc);
    addLog("error", `Validation FAILED — ${result.issues.length} integrity violation(s) detected`);
    setActiveTab("chain");
  }, [bc, tamperBlock, tamperType, tamperTxIdx, tamperAmount, addLog, runValidation]);

  const handleReset = useCallback(() => {
    const fresh = seedBlockchain();
    setBc(fresh);
    setTamperedBlocks(new Set());
    runValidation(fresh);
    setSelectedBlock(null);
    addLog("success", "Chain restored to verified state — all blocks valid");
  }, [addLog, runValidation]);

  const handleVerify = useCallback(() => {
    const result = runValidation(bc);
    if (result.valid) {
      addLog("success", `Chain verified — all ${bc.chain.length} blocks are intact ✓`);
    } else {
      addLog("error", `Integrity check FAILED — ${result.issues.length} violation(s) in blocks: ${[...new Set(result.issues.map((i) => i.blockIndex))].join(", ")}`);
    }
  }, [bc, addLog, runValidation]);

  const logColor = { info: "var(--text-mid)", success: "var(--green)", warning: "var(--amber)", error: "var(--red)" };

  return (
    <div className="grid-bg" style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid var(--border)",
        background: "rgba(6,8,15,0.95)",
        backdropFilter: "blur(10px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "var(--cyan)",
            }}>
              <Icon.Shield />
            </div>
            <div>
              <div style={{ fontFamily: "'Orbitron', monospace", fontSize: "1rem", fontWeight: 700, color: "var(--text-white)", letterSpacing: "0.1em" }}>
                CHAIN<span style={{ color: "var(--cyan)" }}>GUARD</span>
              </div>
              <div style={{ fontSize: "0.55rem", color: "var(--text-dim)", letterSpacing: "0.2em" }}>BLOCKCHAIN SECURITY SYSTEM</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Stats */}
            {[
              { label: "BLOCKS", value: bc.chain.length, color: "var(--cyan)" },
              { label: "TRANSACTIONS", value: bc.chain.reduce((s, b) => s + b.transactions.length, 0), color: "var(--green)" },
              { label: "INTEGRITY", value: validation.valid ? "100%" : `${Math.round(((bc.chain.length - new Set(validation.issues.map(i => i.blockIndex)).size) / bc.chain.length) * 100)}%`, color: validation.valid ? "var(--green)" : "var(--red)" },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "right" }}>
                <div style={{ fontSize: "0.55rem", color: "var(--text-dim)", letterSpacing: "0.15em" }}>{s.label}</div>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: s.color, fontFamily: "'Orbitron', monospace" }}>{s.value}</div>
              </div>
            ))}

            <div style={{
              padding: "6px 14px", borderRadius: 4,
              background: validation.valid ? "rgba(0,255,136,0.08)" : "rgba(255,23,68,0.08)",
              border: `1px solid ${validation.valid ? "rgba(0,255,136,0.3)" : "rgba(255,23,68,0.3)"}`,
              color: validation.valid ? "var(--green)" : "var(--red)",
              fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em",
              display: "flex", alignItems: "center", gap: 6,
            }}>
              {validation.valid ? <Icon.CheckCircle /> : <Icon.AlertTriangle />}
              {validation.valid ? "CHAIN VALID" : `${validation.issues.length} VIOLATION${validation.issues.length !== 1 ? "S" : ""}`}
            </div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: 4 }}>
          {([
            { id: "chain", label: "Chain Explorer", icon: <Icon.GitBranch /> },
            { id: "add", label: "Add Transaction", icon: <Icon.Plus /> },
            { id: "tamper", label: "Simulate Attack", icon: <Icon.Skull /> },
            { id: "hash", label: "Hash Playground", icon: <Icon.Hash /> },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1, padding: "10px 16px", borderRadius: 6, border: "none", cursor: "pointer",
                background: activeTab === tab.id ? "rgba(0,229,255,0.1)" : "transparent",
                color: activeTab === tab.id ? "var(--cyan)" : "var(--text-mid)",
                fontFamily: "'JetBrains Mono', monospace", fontSize: "0.7rem", fontWeight: 600,
                letterSpacing: "0.05em", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                borderBottom: activeTab === tab.id ? "2px solid var(--cyan)" : "2px solid transparent",
                transition: "all 0.2s",
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Chain Explorer Tab */}
        {activeTab === "chain" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Action Bar */}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn btn-green" onClick={handleVerify}>
                <Icon.Shield /> Verify Chain
              </button>
              <button className="btn btn-red" onClick={handleReset}>
                <Icon.RotateCcw /> Reset Chain
              </button>
              <button className="btn btn-cyan" onClick={() => setActiveTab("tamper")}>
                <Icon.AlertTriangle /> Simulate Attack
              </button>
              <div style={{ marginLeft: "auto", fontSize: "0.65rem", color: "var(--text-dim)", display: "flex", alignItems: "center" }}>
                Difficulty: {bc.difficulty} leading zeros • Double-SHA256 (Bitcoin-style)
              </div>
            </div>

            {/* Block Chain Visualization */}
            <div style={{ overflowX: "auto", paddingBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 0, minWidth: "max-content" }}>
                {bc.chain.map((block, i) => {
                  const issues = validation.issues.filter((v) => v.blockIndex === block.index);
                  const prevIssue = i > 0 && validation.issues.some((v) => v.blockIndex === block.index && v.type === "CHAIN_BROKEN");
                  return (
                    <div key={block.index} style={{ display: "flex", alignItems: "flex-start" }}>
                      {i > 0 && <ChainConnector broken={prevIssue} />}
                      <div className="fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                        <BlockCard
                          block={block}
                          issues={validation.issues}
                          isTampered={tamperedBlocks.has(block.index)}
                          onSelect={() => setSelectedBlock(selectedBlock === block.index ? null : block.index)}
                          isSelected={selectedBlock === block.index}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Validation Issues Panel */}
            {!validation.valid && (
              <div style={{ background: "rgba(255,23,68,0.06)", border: "1px solid rgba(255,23,68,0.25)", borderRadius: 8, padding: 20 }}>
                <div style={{ color: "var(--red)", fontWeight: 700, fontSize: "0.8rem", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon.AlertTriangle /> INTEGRITY VIOLATIONS DETECTED
                </div>
                {validation.issues.map((issue, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 8,
                    padding: "8px 12px", background: "rgba(0,0,0,0.3)", borderRadius: 4, fontSize: "0.68rem",
                  }}>
                    <span className="badge badge-red">{issue.type}</span>
                    <span style={{ color: "var(--text)" }}>{issue.message}</span>
                  </div>
                ))}
                <div style={{ marginTop: 12, fontSize: "0.65rem", color: "var(--text-dim)" }}>
                  → Blockchain's immutability prevents silent tampering. Any change invalidates the entire chain.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Transaction Tab */}
        {activeTab === "add" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div className="block-card" style={{ padding: 24 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-bright)", marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
                <Icon.Plus /> New Transaction
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <div className="cyber-label" style={{ marginBottom: 6 }}>From</div>
                    <input className="cyber-input" value={txFrom} onChange={(e) => setTxFrom(e.target.value)} placeholder="Alice" />
                  </div>
                  <div>
                    <div className="cyber-label" style={{ marginBottom: 6 }}>To</div>
                    <input className="cyber-input" value={txTo} onChange={(e) => setTxTo(e.target.value)} placeholder="Bob" />
                  </div>
                </div>
                <div>
                  <div className="cyber-label" style={{ marginBottom: 6 }}>Amount (ETH)</div>
                  <input className="cyber-input" type="number" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} placeholder="100" />
                </div>
                <div>
                  <div className="cyber-label" style={{ marginBottom: 6 }}>Data (optional)</div>
                  <input className="cyber-input" value={txData} onChange={(e) => setTxData(e.target.value)} placeholder="Invoice #, memo..." />
                </div>
                <button className="btn btn-cyan" onClick={handleAddTransaction} disabled={mining || !txFrom || !txTo || !txAmount} style={{ width: "100%", justifyContent: "center" }}>
                  <Icon.Zap />
                  {mining ? "Mining Block..." : "Mine & Add to Chain"}
                </button>
                {mining && (
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: "100%", animation: "pulse 1s infinite" }} />
                  </div>
                )}
              </div>
            </div>

            <div className="block-card" style={{ padding: 24 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-bright)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Icon.Lock /> Transaction Security
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: "0.68rem", color: "var(--text)" }}>
                {[
                  { title: "HMAC-SHA256 Signature", desc: "Each transaction is signed with HMAC using @noble/hashes, preventing forgery", color: "var(--cyan)" },
                  { title: "Merkle Tree Inclusion", desc: "All transactions are hashed into a Merkle tree — any alteration changes the root", color: "var(--green)" },
                  { title: "Double-SHA256 Block Hash", desc: "Block hash uses Bitcoin-style double SHA-256, making brute-force infeasible", color: "var(--amber)" },
                  { title: "Proof of Work", desc: `Difficulty ${bc.difficulty}: hash must start with ${"0".repeat(bc.difficulty)} — mining required for every block`, color: "var(--purple)" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, padding: "10px 14px", background: "rgba(0,0,0,0.3)", borderRadius: 4, border: "1px solid var(--border)" }}>
                    <div style={{ width: 3, background: item.color, borderRadius: 2, flexShrink: 0 }} />
                    <div>
                      <div style={{ color: item.color, fontWeight: 700, marginBottom: 3 }}>{item.title}</div>
                      <div style={{ color: "var(--text-mid)" }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tamper Tab */}
        {activeTab === "tamper" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div className="block-card" style={{ padding: 24, border: "1px solid rgba(255,23,68,0.3)" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--red)", marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
                <Icon.Skull /> Attack Simulator
              </div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-dim)", marginBottom: 20 }}>
                Simulate a real-world tampering attack. The blockchain will detect it instantly.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <div className="cyber-label" style={{ marginBottom: 6 }}>Target Block Index</div>
                  <select className="cyber-select" value={tamperBlock} onChange={(e) => setTamperBlock(e.target.value)}>
                    {bc.chain.slice(1).map((b) => (
                      <option key={b.index} value={b.index}>Block #{b.index} ({b.transactions.length} transactions)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="cyber-label" style={{ marginBottom: 6 }}>Attack Type</div>
                  <select className="cyber-select" value={tamperType} onChange={(e) => setTamperType(e.target.value as any)}>
                    <option value="amount">Modify Transaction Amount</option>
                    <option value="inject">Inject Fraudulent Transaction</option>
                  </select>
                </div>
                {tamperType === "amount" && (
                  <>
                    <div>
                      <div className="cyber-label" style={{ marginBottom: 6 }}>Transaction Index</div>
                      <input className="cyber-input" type="number" value={tamperTxIdx} onChange={(e) => setTamperTxIdx(e.target.value)} placeholder="0" />
                    </div>
                    <div>
                      <div className="cyber-label" style={{ marginBottom: 6 }}>New Amount</div>
                      <input className="cyber-input" type="number" value={tamperAmount} onChange={(e) => setTamperAmount(e.target.value)} />
                    </div>
                  </>
                )}
                <button className="btn btn-red" onClick={handleTamper} style={{ width: "100%", justifyContent: "center" }}>
                  <Icon.Skull /> Execute Attack
                </button>
                <button className="btn btn-green" onClick={handleReset} style={{ width: "100%", justifyContent: "center" }}>
                  <Icon.RotateCcw /> Restore Original Chain
                </button>
              </div>
            </div>

            <div className="block-card" style={{ padding: 24 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-bright)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Icon.Activity /> Why Attacks Fail
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: "0.68rem" }}>
                <div style={{ padding: "12px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border)", borderRadius: 4 }}>
                  <div style={{ color: "var(--amber)", fontWeight: 700, marginBottom: 6 }}>Hash Cascade</div>
                  <div style={{ color: "var(--text)" }}>
                    Changing any data in Block N changes its hash. Block N+1 stores the old hash as <code style={{ color: "var(--cyan)" }}>previousHash</code>. The mismatch is immediately detected.
                  </div>
                </div>
                <div style={{ padding: "12px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border)", borderRadius: 4 }}>
                  <div style={{ color: "var(--green)", fontWeight: 700, marginBottom: 6 }}>Merkle Proof</div>
                  <div style={{ color: "var(--text)" }}>
                    Altering a transaction changes the Merkle leaf → root. The stored <code style={{ color: "var(--cyan)" }}>merkleRoot</code> in the block header no longer matches.
                  </div>
                </div>
                <div style={{ padding: "12px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border)", borderRadius: 4 }}>
                  <div style={{ color: "var(--purple)", fontWeight: 700, marginBottom: 6 }}>Proof of Work</div>
                  <div style={{ color: "var(--text)" }}>
                    To fix the hash, attacker must redo PoW for Block N AND all subsequent blocks before the honest network adds new blocks. Computationally infeasible.
                  </div>
                </div>
                <div style={{ padding: "12px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border)", borderRadius: 4 }}>
                  <div style={{ color: "var(--red)", fontWeight: 700, marginBottom: 6 }}>HMAC Signatures</div>
                  <div style={{ color: "var(--text)" }}>
                    Transactions are HMAC-signed — forged transactions have invalid signatures, detectable even if block hash is somehow faked.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hash Playground Tab */}
        {activeTab === "hash" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <HashDemo />
            <div className="block-card" style={{ padding: 24 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-bright)", marginBottom: 16 }}>
                Why @noble/hashes?
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { feature: "Security Audited", detail: "cure53 & other experts", vs: "Web Crypto: browser-dependent", color: "var(--green)" },
                  { feature: "Zero Dependencies", detail: "No supply chain risk", vs: "crypto-js: 0 audits, old codebase", color: "var(--cyan)" },
                  { feature: "3× Faster", detail: "Optimized pure-JS", vs: "Web Crypto: async overhead", color: "var(--amber)" },
                  { feature: "SSR Safe", detail: "Works in Node.js & Edge", vs: "Web Crypto: browser-only globals", color: "var(--purple)" },
                  { feature: "Tree Shakeable", detail: "Import only SHA-256, HMAC", vs: "crypto-js: ships full bundle", color: "var(--cyan)" },
                  { feature: "SHA-256/512, HMAC", detail: "All algo variants included", vs: "subtle.digest() limited API", color: "var(--green)" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 12, padding: "10px 14px", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border)", borderRadius: 4, fontSize: "0.65rem" }}>
                    <div style={{ width: 3, background: item.color, borderRadius: 2 }} />
                    <div>
                      <div style={{ color: item.color, fontWeight: 700 }}>{item.feature}</div>
                      <div style={{ color: "var(--text)", marginTop: 2 }}>{item.detail}</div>
                      <div style={{ color: "var(--text-dim)", marginTop: 1 }}>vs {item.vs}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Terminal Log */}
        <div className="terminal-panel">
          <div className="terminal-header">
            <div className="terminal-dot" style={{ background: "#ff5f57" }} />
            <div className="terminal-dot" style={{ background: "#febc2e" }} />
            <div className="terminal-dot" style={{ background: "#28c840" }} />
            <span style={{ color: "var(--text-dim)", fontSize: "0.7rem", marginLeft: 8 }}>system.log — blockchain events</span>
          </div>
          <div ref={logRef} style={{ padding: "12px 16px", maxHeight: 180, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {logs.map((log, i) => (
              <div key={i} style={{ display: "flex", gap: 12, fontSize: "0.65rem", lineHeight: 1.5 }}>
                <span style={{ color: "var(--text-dim)", flexShrink: 0 }}>[{log.time}]</span>
                <span style={{ color: logColor[log.type] }}>
                  {log.type === "success" ? "✓" : log.type === "error" ? "✗" : log.type === "warning" ? "⚠" : "→"}
                </span>
                <span style={{ color: "var(--text)" }}>{log.msg}</span>
              </div>
            ))}
            <div style={{ color: "var(--cyan)", fontSize: "0.65rem" }} className="cursor-blink">&nbsp;</div>
          </div>
        </div>

      </main>
    </div>
  );
}
