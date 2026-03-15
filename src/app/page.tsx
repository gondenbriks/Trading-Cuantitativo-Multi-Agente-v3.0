"use client";

import { useState, useCallback } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
interface PipelineConfig {
  symbol: string;
  start_date: string;
  end_date: string;
  n_synthetic_paths: number;
  n_monkeys: number;
  total_capital: number;
  capital_method: string;
}

const TABS = [
  { id: "pipeline",    label: "🚀 Pipeline",    desc: "Análisis completo" },
  { id: "rules",       label: "📋 Reglas",       desc: "IF-THEN extraídas" },
  { id: "validation",  label: "✅ Validación",   desc: "Monkey test & WRC" },
  { id: "capital",     label: "💰 Capital",      desc: "Kelly / Vince" },
  { id: "sentiment",   label: "🧠 Sentiment",    desc: "FinBERT NLP" },
  { id: "rag",         label: "📚 RAG",          desc: "Vector store" },
  { id: "audio",       label: "🎙️ Audio",        desc: "Whisper FOMC" },
  { id: "trading",     label: "📈 Trading",      desc: "Alpaca live" },
  { id: "logs",        label: "🪵 Logs",          desc: "Sistema" },
];

// ── API helper ─────────────────────────────────────────────────────────────
async function apiFetch(path: string, body?: object) {
  const url = `/api/quant${path}`;
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

// ── Stat card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, unit = "", color = "#6366f1", icon = "" }: {
  label: string; value: string | number; unit?: string; color?: string; icon?: string;
}) {
  return (
    <div className="stat-card fade-in-up">
      <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>
        {value}<span style={{ fontSize: 14, fontWeight: 400, color: "#64748b" }}> {unit}</span>
      </div>
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────────────────────────
function Badge({ value, className = "badge-blue" }: { value: string; className?: string }) {
  return (
    <span className={className} style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
      {value}
    </span>
  );
}

// ── Loading spinner ────────────────────────────────────────────────────────
function Loader() {
  return <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#94a3b8" }}><div className="spinner" /><span>Procesando...</span></div>;
}

// ═══════════════════════════════════════════════════════════════════════════
//  TAB PANELS
// ═══════════════════════════════════════════════════════════════════════════

// ─── Tab 1: Pipeline ───────────────────────────────────────────────────────
function PipelineTab() {
  const [config, setConfig] = useState<PipelineConfig>({
    symbol: "SPY", start_date: "2020-01-01", end_date: "",
    n_synthetic_paths: 200, n_monkeys: 500, total_capital: 100000,
    capital_method: "kelly_fractional",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const run = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/pipeline/analyze", {
        ...config,
        end_date: config.end_date || undefined,
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const field = (label: string, key: keyof PipelineConfig, type = "text") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>{label}</label>
      <input
        className="q-input"
        type={type}
        value={config[key] as string}
        onChange={e => setConfig(p => ({ ...p, [key]: type === "number" ? Number(e.target.value) : e.target.value }))}
      />
    </div>
  );

  const bt = result?.backtest as Record<string, unknown> | undefined;
  const mt = result?.monkey_test as Record<string, unknown> | undefined;

  return (
    <div className="fade-in-up" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Config */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>⚙️ Configuración del Pipeline</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
          {field("Símbolo", "symbol")}
          {field("Fecha inicio", "start_date", "date")}
          {field("Fecha fin", "end_date", "date")}
          {field("Capital total ($)", "total_capital", "number")}
          {field("Rutas sintéticas", "n_synthetic_paths", "number")}
          {field("N° Monkeys", "n_monkeys", "number")}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button className="btn-glow" onClick={run} disabled={loading} style={{ position: "relative", zIndex: 1 }}>
            {loading ? "⏳ Analizando..." : "🚀 Run Full Analysis"}
          </button>
          {loading && <Loader />}
        </div>
      </div>

      {/* Results */}
      {result && !loading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 16 }}>
          <StatCard label="Sharpe Ratio" value={String(bt?.sharpe_ratio ?? "—")} color="#6366f1" icon="📊" />
          <StatCard label="Total Return" value={`${((bt?.total_return as number ?? 0) * 100).toFixed(2)}`} unit="%" color="#10b981" icon="💹" />
          <StatCard label="Max Drawdown" value={`${((bt?.max_drawdown as number ?? 0) * 100).toFixed(2)}`} unit="%" color="#ef4444" icon="📉" />
          <StatCard label="Win Rate" value={`${((bt?.win_rate as number ?? 0) * 100).toFixed(1)}`} unit="%" color="#f59e0b" icon="🎯" />
          <StatCard label="Monkey %ile" value={String(mt?.percentile ?? "—")} unit="%" color="#8b5cf6" icon="🐒" />
          <StatCard label="P-Value" value={String(mt?.p_value ?? "—")} color={Number(mt?.p_value) < 0.05 ? "#10b981" : "#ef4444"} icon="📐" />
        </div>
      )}

      {result && (
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ marginBottom: 12, fontWeight: 700 }}>🐒 Monkey Test</h3>
          <p style={{ color: "#94a3b8", fontSize: 13 }}>{String(mt?.interpretation ?? "")}</p>
          <div style={{ marginTop: 8 }}>
            <Badge value={mt?.passed ? "✓ PASSED" : "✗ FAILED"} className={mt?.passed ? "badge-green" : "badge-red"} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab 2: Reglas ─────────────────────────────────────────────────────────
function RulesTab() {
  const [symbol, setSymbol] = useState("SPY");
  const [loading, setLoading] = useState(false);
  const [rules, setRules] = useState<unknown[]>([]);

  const extract = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/rules/extract", { symbol, start_date: "2020-01-01" });
      setRules(data.rules || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div className="glass-card" style={{ padding: 20, marginBottom: 20, display: "flex", gap: 12, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}>
          <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Símbolo</label>
          <input className="q-input" value={symbol} onChange={e => setSymbol(e.target.value)} />
        </div>
        <button className="btn-glow" onClick={extract} disabled={loading} style={{ position: "relative", zIndex: 1 }}>
          {loading ? "⏳ Extrayendo..." : "🔍 Extraer Reglas"}
        </button>
      </div>

      {rules.length > 0 && (
        <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
          <table className="q-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Regla IF-THEN</th>
                <th>Acción</th>
                <th>Confianza</th>
                <th>Soporte</th>
              </tr>
            </thead>
            <tbody>
              {(rules as Array<Record<string, unknown>>).map((r, i) => (
                <tr key={i}>
                  <td style={{ color: "#64748b" }}>{i + 1}</td>
                  <td style={{ fontFamily: "monospace", fontSize: 12, maxWidth: 500, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {String(r.rule_text)}
                  </td>
                  <td>
                    <Badge value={String(r.action)} className={r.action === "BUY" ? "badge-green" : "badge-red"} />
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="progress-bar" style={{ width: 60 }}>
                        <div className="progress-fill" style={{ width: `${(Number(r.confidence) * 100).toFixed(0)}%` }} />
                      </div>
                      <span>{(Number(r.confidence) * 100).toFixed(1)}%</span>
                    </div>
                  </td>
                  <td style={{ color: "#94a3b8" }}>{String(r.support)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Tab 3: Validación ─────────────────────────────────────────────────────
function ValidationTab() {
  const [symbol, setSymbol] = useState("SPY");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const run = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/monkey-test/run", { symbol, start_date: "2020-01-01", n_monkeys: 500 });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const tr = result?.test_result as Record<string, unknown> | undefined;

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div className="glass-card" style={{ padding: 20, marginBottom: 20, display: "flex", gap: 12, alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}>
          <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Símbolo</label>
          <input className="q-input" value={symbol} onChange={e => setSymbol(e.target.value)} />
        </div>
        <button className="btn-glow" onClick={run} disabled={loading} style={{ position: "relative", zIndex: 1 }}>
          {loading ? "⏳ Validando..." : "🐒 Run Monkey Test"}
        </button>
      </div>

      {tr && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 16 }}>
          <StatCard label="Strategy Sharpe" value={String(tr.strategy_sharpe)} color="#6366f1" icon="📊" />
          <StatCard label="Percentil" value={String(tr.percentile)} unit="%" color="#10b981" icon="📈" />
          <StatCard label="P-Value" value={String(tr.p_value)} color={Number(tr.p_value) < 0.05 ? "#10b981" : "#ef4444"} icon="📐" />
          <StatCard label="Monkeys Mean" value={String(tr.monkey_sharpe_mean)} color="#94a3b8" icon="🐒" />
          <StatCard label="N Monkeys" value={String(tr.n_monkeys)} color="#8b5cf6" icon="🔢" />
          <div className="stat-card" style={{ gridColumn: "span 2" }}>
            <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, marginBottom: 8 }}>RESULTADO</div>
            <Badge value={tr.passed ? "✓ PASSED — Top 5%" : "✗ FAILED"} className={tr.passed ? "badge-green" : "badge-red"} />
            <p style={{ marginTop: 10, color: "#94a3b8", fontSize: 13 }}>{String(tr.interpretation)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab 4: Capital ────────────────────────────────────────────────────────
function CapitalTab() {
  const [returns, setReturns] = useState("-0.02, 0.03, -0.01, 0.05, 0.02, -0.03, 0.04, 0.01");
  const [capital, setCapital] = useState("100000");
  const [method, setMethod] = useState("kelly_fractional");
  const [loading, setLoading] = useState(false);
  const [kelly, setKelly] = useState<Record<string, unknown> | null>(null);
  const [vince, setVince] = useState<Record<string, unknown> | null>(null);

  const run = async () => {
    setLoading(true);
    const r = returns.split(",").map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    try {
      const [k, v] = await Promise.all([
        apiFetch("/money-management/kelly", { returns: r, method: "fractional" }),
        apiFetch("/money-management/vince-lspt", { returns: r }),
      ]);
      setKelly(k);
      setVince(v);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>💰 Optimización de Capital</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Retornos (separados por coma)</label>
            <input className="q-input" value={returns} onChange={e => setReturns(e.target.value)} />
          </div>
          <div>
            <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Capital Total ($)</label>
            <input className="q-input" type="number" value={capital} onChange={e => setCapital(e.target.value)} />
          </div>
        </div>
        <button className="btn-glow" onClick={run} disabled={loading} style={{ position: "relative", zIndex: 1 }}>
          {loading ? "⏳ Calculando..." : "🔢 Calcular Asignación"}
        </button>
      </div>

      {kelly && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="glass-card" style={{ padding: 20 }}>
            <h4 style={{ fontWeight: 700, marginBottom: 16, color: "#a78bfa" }}>📊 Kelly Criterion</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(kelly as Record<string, unknown>).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2a2f3e", paddingBottom: 8 }}>
                  <span style={{ color: "#94a3b8", fontSize: 13 }}>{k.replace(/_/g, " ")}</span>
                  <span style={{ fontWeight: 600 }}>{typeof v === "number" ? (v * 100).toFixed(2) + "%" : String(v)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card" style={{ padding: 20 }}>
            <h4 style={{ fontWeight: 700, marginBottom: 16, color: "#38bdf8" }}>📐 Ralph Vince LSPT</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(vince as Record<string, unknown>).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #2a2f3e", paddingBottom: 8 }}>
                  <span style={{ color: "#94a3b8", fontSize: 13 }}>{k.replace(/_/g, " ")}</span>
                  <span style={{ fontWeight: 600 }}>{String(v)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab 5: Sentiment ──────────────────────────────────────────────────────
function SentimentTab() {
  const [text, setText] = useState("Apple beats earnings expectations with record quarterly revenue");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const analyze = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/sentiment/analyze", { text });
      setResult(data);
    } finally { setLoading(false); }
  };

  const sentVal = result?.sentiment_value as number | undefined;
  const gaugeColor = sentVal !== undefined
    ? sentVal > 0.1 ? "#10b981" : sentVal < -0.1 ? "#ef4444" : "#f59e0b"
    : "#6366f1";

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🧠 FinBERT Sentiment Analysis</h3>
        <textarea
          className="q-input"
          rows={4}
          value={text}
          onChange={e => setText(e.target.value)}
          style={{ resize: "vertical" }}
          placeholder="Ingresa texto financiero para analizar..."
        />
        <button className="btn-glow" onClick={analyze} disabled={loading} style={{ marginTop: 12, position: "relative", zIndex: 1 }}>
          {loading ? "⏳ Analizando..." : "🔍 Analizar Sentimiento"}
        </button>
      </div>

      {result && (
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 20 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 48, fontWeight: 900, color: gaugeColor }}>
                {sentVal !== undefined ? (sentVal >= 0 ? "+" : "") + (sentVal * 100).toFixed(1) : "—"}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>Sentiment Score</div>
            </div>
            <div>
              <Badge
                value={String(result.label ?? "").toUpperCase()}
                className={
                  result.label === "positive" ? "badge-green" :
                  result.label === "negative" ? "badge-red" : "badge-yellow"
                }
              />
              <div style={{ marginTop: 8, color: "#94a3b8", fontSize: 13 }}>Método: {String(result.method)}</div>
              <div style={{ marginTop: 4, color: "#94a3b8", fontSize: 13 }}>Confianza: {((result.score as number ?? 0) * 100).toFixed(1)}%</div>
            </div>
          </div>
          {(() => {
            const entities = result.entities as string[] | undefined;
            return entities && entities.length > 0 ? (
              <div>
                <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 8 }}>ENTIDADES DETECTADAS</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {entities.map((e, i) => (
                    <Badge key={i} value={e} className="badge-purple" />
                  ))}
                </div>
              </div>
            ) : null;
          })()}
        </div>
      )}
    </div>
  );
}

// ─── Tab 6: RAG ────────────────────────────────────────────────────────────
function RAGTab() {
  const [content, setContent] = useState("");
  const [docType, setDocType] = useState("news");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [queryResult, setQueryResult] = useState<Record<string, unknown> | null>(null);

  const ingest = async () => {
    setLoading(true);
    try {
      await apiFetch("/rag/ingest", { content, doc_type: docType });
      const s = await apiFetch("/rag/stats");
      setStats(s);
    } finally { setLoading(false); }
  };

  const queryRag = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/rag/query", { question: query, n_results: 3 });
      setQueryResult(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>📥 Ingestar Documento</h3>
        <select className="q-input" value={docType} onChange={e => setDocType(e.target.value)} style={{ marginBottom: 12 }}>
          <option value="news">📰 Noticia</option>
          <option value="10k">📄 10-K Filing</option>
          <option value="10q">📄 10-Q Filing</option>
          <option value="earnings_call">🎙️ Earnings Call</option>
          <option value="research_report">🔬 Research Report</option>
        </select>
        <textarea className="q-input" rows={5} value={content} onChange={e => setContent(e.target.value)} placeholder="Pega el contenido del documento aquí..." style={{ marginBottom: 12, resize: "vertical" }} />
        <button className="btn-glow" onClick={ingest} disabled={loading || !content} style={{ position: "relative", zIndex: 1 }}>
          📚 Ingestar al Vector Store
        </button>
        {stats && (
          <div style={{ marginTop: 12, color: "#94a3b8", fontSize: 13 }}>
            ✅ Vector Store: <strong style={{ color: "#10b981" }}>{String(stats.total_chunks)}</strong> chunks indexados
          </div>
        )}
      </div>

      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>💬 Query al RAG</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input className="q-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="¿Cuál es el outlook para tecnología?" />
          <button className="btn-glow" onClick={queryRag} disabled={loading || !query} style={{ whiteSpace: "nowrap", position: "relative", zIndex: 1 }}>
            🔍 Consultar
          </button>
        </div>

        {queryResult && (
          <div style={{ marginTop: 16 }}>
            {(queryResult.results as Array<Record<string, unknown>>)?.map((r, i) => (
              <div key={i} style={{ background: "#111318", border: "1px solid #2a2f3e", borderRadius: 8, padding: 12, marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <Badge value={`#${i + 1}`} className="badge-blue" />
                  <span style={{ color: "#64748b", fontSize: 12 }}>Score: {((r.score as number) * 100).toFixed(1)}%</span>
                </div>
                <p style={{ color: "#94a3b8", fontSize: 13, lineHeight: 1.6 }}>{String(r.chunk)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tab 7: Audio ──────────────────────────────────────────────────────────
function AudioTab() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"audio" | "fomc" | "earnings">("audio");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const transcribe = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const endpoint = `/api/quant/transcribe/${mode}`;
      const res = await fetch(endpoint, { method: "POST", body: formData });
      const data = await res.json();
      setResult(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🎙️ Transcripción de Audio con Whisper</h3>
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          {(["audio", "fomc", "earnings"] as const).map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: "8px 16px", borderRadius: 8, border: "1px solid",
              borderColor: mode === m ? "#6366f1" : "#2a2f3e",
              background: mode === m ? "rgba(99,102,241,0.15)" : "transparent",
              color: mode === m ? "#818cf8" : "#94a3b8",
              cursor: "pointer", fontWeight: 600, fontSize: 13,
            }}>
              {m === "audio" ? "🔊 General" : m === "fomc" ? "🏛️ FOMC" : "📊 Earnings"}
            </button>
          ))}
        </div>
        <input type="file" accept="audio/*" onChange={e => setFile(e.target.files?.[0] ?? null)} style={{ color: "#94a3b8", marginBottom: 16 }} />
        <button className="btn-glow" onClick={transcribe} disabled={loading || !file} style={{ position: "relative", zIndex: 1 }}>
          {loading ? "⏳ Transcribiendo..." : "🎙️ Transcribir"}
        </button>
      </div>

      {result && (
        <div className="glass-card" style={{ padding: 20 }}>
          <h4 style={{ fontWeight: 700, marginBottom: 12 }}>📝 Transcripción</h4>
          <div className="code-block" style={{ marginBottom: 16 }}>{String(result.text)}</div>
          {result.fomc_analysis && typeof result.fomc_analysis === "object" && (() => {
            const fa = result.fomc_analysis as Record<string, unknown>;
            return (
              <div>
                <h4 style={{ fontWeight: 700, marginBottom: 12, color: "#a78bfa" }}>🏛️ Análisis FOMC</h4>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <Badge value={String(fa.tone ?? "")} className="badge-purple" />
                  <Badge value={String(fa.rate_hike_probability ?? "")} className="badge-yellow" />
                </div>
                <p style={{ marginTop: 10, color: "#94a3b8", fontSize: 13 }}>
                  {String(fa.market_implication ?? "")}
                </p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

// ─── Tab 8: Trading ────────────────────────────────────────────────────────
function TradingTab() {
  const [symbol, setSymbol] = useState("AAPL");
  const [qty, setQty] = useState("1");
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<Record<string, unknown> | null>(null);
  const [positions, setPositions] = useState<unknown[]>([]);
  const [orderResult, setOrderResult] = useState<Record<string, unknown> | null>(null);

  const loadAccount = async () => {
    setLoading(true);
    try {
      const [acc, pos] = await Promise.all([
        apiFetch("/trading/account"),
        apiFetch("/trading/positions"),
      ]);
      setAccount(acc);
      setPositions(pos);
    } finally { setLoading(false); }
  };

  const order = async (side: "buy" | "sell") => {
    setLoading(true);
    try {
      const data = await apiFetch(`/trading/${side}`, { symbol, qty: Number(qty), side, order_type: "market" });
      setOrderResult(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in-up" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>📈 Alpaca Trading Panel</h3>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Badge value="PAPER MODE" className="badge-yellow" />
            <button onClick={loadAccount} style={{ background: "transparent", border: "1px solid #2a2f3e", borderRadius: 8, padding: "6px 12px", color: "#94a3b8", cursor: "pointer" }}>
              🔄 Refresh
            </button>
          </div>
        </div>
        {account && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12, marginBottom: 20 }}>
            <StatCard label="Portfolio Value" value={`$${Number(account.portfolio_value).toLocaleString()}`} color="#10b981" icon="💼" />
            <StatCard label="Cash" value={`$${Number(account.cash).toLocaleString()}`} color="#6366f1" icon="💵" />
            <StatCard label="Buying Power" value={`$${Number(account.buying_power).toLocaleString()}`} color="#f59e0b" icon="⚡" />
          </div>
        )}
        {!account && <button className="btn-glow" onClick={loadAccount} disabled={loading} style={{ position: "relative", zIndex: 1 }}>🔗 Conectar Cuenta</button>}
      </div>

      <div className="glass-card" style={{ padding: 20 }}>
        <h4 style={{ fontWeight: 700, marginBottom: 16 }}>📋 Nueva Orden</h4>
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 2 }}>
            <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Símbolo</label>
            <input className="q-input" value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ color: "#94a3b8", fontSize: 12, display: "block", marginBottom: 6 }}>Cantidad</label>
            <input className="q-input" type="number" value={qty} onChange={e => setQty(e.target.value)} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => order("buy")} disabled={loading} style={{ flex: 1, padding: "12px", background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.5)", borderRadius: 10, color: "#10b981", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            ▲ BUY {symbol}
          </button>
          <button onClick={() => order("sell")} disabled={loading} style={{ flex: 1, padding: "12px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.5)", borderRadius: 10, color: "#ef4444", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            ▼ SELL {symbol}
          </button>
        </div>
        {orderResult && (
          <div style={{ marginTop: 12, padding: 12, background: "#111318", borderRadius: 8, fontSize: 13, color: "#94a3b8" }}>
            ✅ Orden: {String(orderResult.id)} | Status: {String(orderResult.status)}
          </div>
        )}
      </div>

      {positions.length > 0 && (
        <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", fontWeight: 700 }}>📊 Posiciones Abiertas</div>
          <table className="q-table">
            <thead>
              <tr><th>Símbolo</th><th>Qty</th><th>Entry</th><th>Precio</th><th>P&L</th><th>P&L%</th></tr>
            </thead>
            <tbody>
              {(positions as Array<Record<string, unknown>>).map((p, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 700 }}>{String(p.symbol)}</td>
                  <td>{String(p.qty)}</td>
                  <td>${Number(p.avg_entry_price).toFixed(2)}</td>
                  <td>${Number(p.current_price).toFixed(2)}</td>
                  <td style={{ color: Number(p.unrealized_pl) >= 0 ? "#10b981" : "#ef4444", fontWeight: 600 }}>
                    ${Number(p.unrealized_pl).toFixed(2)}
                  </td>
                  <td style={{ color: Number(p.unrealized_plpc) >= 0 ? "#10b981" : "#ef4444" }}>
                    {(Number(p.unrealized_plpc) * 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Tab 9: Logs ───────────────────────────────────────────────────────────
function LogsTab() {
  const [logs, setLogs] = useState<string[]>([
    `[${new Date().toISOString()}] INFO  | System | Quant Trading System v3.0 iniciado`,
    `[${new Date().toISOString()}] INFO  | DataManager | Cache inicializado`,
    `[${new Date().toISOString()}] INFO  | FinBERT | Modelo de sentimiento listo`,
    `[${new Date().toISOString()}] INFO  | RAG | ChromaDB conectado`,
    `[${new Date().toISOString()}] INFO  | Alpaca | API configurada en modo PAPER`,
  ]);
  const [filter, setFilter] = useState("ALL");

  const clearLogs = () => setLogs([`[${new Date().toISOString()}] INFO  | System | Logs borrados`]);
  const filtered = filter === "ALL" ? logs : logs.filter(l => l.includes(filter));

  return (
    <div className="fade-in-up" style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <h3 style={{ fontWeight: 700 }}>🪵 Logs del Sistema</h3>
        <div style={{ flex: 1 }} />
        {["ALL", "INFO", "WARN", "ERROR"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 8, border: "1px solid",
            borderColor: filter === f ? "#6366f1" : "#2a2f3e",
            background: filter === f ? "rgba(99,102,241,0.15)" : "transparent",
            color: filter === f ? "#818cf8" : "#94a3b8",
            cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}>{f}</button>
        ))}
        <button onClick={clearLogs} style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid #2a2f3e", background: "transparent", color: "#94a3b8", cursor: "pointer", fontSize: 12 }}>
          🗑️ Limpiar
        </button>
      </div>
      <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ background: "#0a0b0f", padding: 16, fontFamily: "monospace", fontSize: 12, maxHeight: 500, overflowY: "auto" }}>
          {filtered.map((log, i) => (
            <div key={i} style={{
              padding: "3px 0",
              color: log.includes("ERROR") ? "#ef4444" : log.includes("WARN") ? "#f59e0b" : "#94a3b8",
              borderBottom: "1px solid rgba(42,47,62,0.3)",
            }}>
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("pipeline");

  const renderTab = () => {
    switch (activeTab) {
      case "pipeline":   return <PipelineTab />;
      case "rules":      return <RulesTab />;
      case "validation": return <ValidationTab />;
      case "capital":    return <CapitalTab />;
      case "sentiment":  return <SentimentTab />;
      case "rag":        return <RAGTab />;
      case "audio":      return <AudioTab />;
      case "trading":    return <TradingTab />;
      case "logs":       return <LogsTab />;
      default:           return <PipelineTab />;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      {/* Header */}
      <div className="header-gradient-line" />
      <header style={{
        background: "rgba(17, 19, 24, 0.9)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border)",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        height: 60,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
            ⚡
          </div>
          <div>
            <div className="gradient-text" style={{ fontSize: 16, fontWeight: 800 }}>Quant Trading v3.0</div>
            <div style={{ fontSize: 11, color: "#475569" }}>Sistema Multi-Agente</div>
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ padding: "4px 12px", borderRadius: 20, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#10b981", fontSize: 12, fontWeight: 600 }}>
            ● LIVE
          </div>
          <div style={{ padding: "4px 12px", borderRadius: 20, background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#fbbf24", fontSize: 12, fontWeight: 600 }}>
            PAPER MODE
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        {TABS.map(tab => (
          <div
            key={tab.id}
            className={`tab-item ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
            id={`tab-${tab.id}`}
            title={tab.desc}
          >
            {tab.label}
          </div>
        ))}
      </nav>

      {/* Content */}
      <main style={{ maxWidth: 1400, margin: "0 auto" }}>
        {renderTab()}
      </main>
    </div>
  );
}
