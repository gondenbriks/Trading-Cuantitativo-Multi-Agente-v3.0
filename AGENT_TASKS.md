# 📋 Tareas por Agente — Sistema de Trading Cuantitativo v3.0

---

## 🔧 AGENTE 1: Backend Python Agent

> Responsable de todo el motor cuantitativo en Python/FastAPI.

### Sprint 1 — Fundación (Fase 0-1)
```
[x] Crear estructura: mini-services/quant-service/core/
[x] Generar requirements.txt con dependencias versionadas
[x] Generar pyproject.toml
[x] Crear .env.example
[x] Implementar core/__init__.py
[x] Implementar core/data_manager.py
    - Clase DataManager con yfinance
    - Cache en Parquet
    - Descarga OHLCV, dividends, splits
[x] Implementar core/indicators.py
    - RSI, MACD, Bollinger Bands, ATR, SMA, EMA
    - Integración pandas-ta
[x] Tests unitarios: test_data_manager.py, test_indicators.py
```

### Sprint 2 — Reglas y Validación (Fase 2)
```
[x] Implementar core/rule_extractor.py
    - Decision Trees → reglas IF-THEN
    - Meta-Labeling con XGBoost
    - Serialización legible de reglas
[x] Implementar core/synthetic_data.py
    - GBM (Geometric Brownian Motion)
    - Bootstrap de series históricas
[x] Implementar core/monkey_test.py
    - N traders aleatorios
    - P-value y percentil
[ ] Tests unitarios
```

### Sprint 3 — Money Management y Fuzzy (Fase 3)
```
[x] Implementar core/money_management.py
    - Kelly Criterion (standard + fractional)
    - Ralph Vince LSPT (optimal-f)
    - Risk Parity
    - Mean-Variance (Markowitz)
[x] Implementar core/fuzzy_system.py
    - Fuzzificación de indicadores
    - Motor de inferencia
    - Defuzzificación
[ ] Tests unitarios
```

### Sprint 4 — Validación Avanzada y GP (Fase 4)
```
[x] Implementar core/advanced_validation.py
    - WhitesRealityCheck
    - HansenSPA
    - CombinatorialPurgedCV
    - PermutationTest
    - AdvancedValidator (consolidado)
[x] Implementar core/genetic_programming.py
    - StrategyGenerator con individuos aleatorios
    - NSGA-II multi-objetivo
    - Front de Pareto
[ ] Tests unitarios
```

### Sprint 5 — Trading y Pipeline (Fases 6-7)
```
[x] Implementar core/alpaca_trader.py
    - AlpacaTrader (CRUD órdenes)
    - AlpacaTradingAgent (estrategia integrada)
    - Paper y Live trading
[x] Implementar core/backtest_engine.py
    - Motor vectorbt
    - Métricas completas
    - Equity curves
[x] Implementar main.py
    - FastAPI app con 100+ endpoints
    - CORS, middleware, error handling
    - Pipeline /pipeline/analyze
[ ] Tests de integración
```

---

## 🧠 AGENTE 2: NLP/AI Agent

> Responsable de módulos de NLP, modelos ML y sistemas de IA.

### Sprint Único — Módulos NLP/AI (Fase 5)
```
[x] Implementar core/finbert_sentiment.py
    - FinBERTSentimentAnalyzer con transformers
    - Fallback léxico si no hay GPU
    - analyze(), analyze_batch(), analyze_news_headline()
    - analyze_earnings_call(), get_sentiment_index()
    - Detección de entidades financieras
    - Endpoints: /sentiment/*

[x] Implementar core/rag_system.py
    - RAGSystem con ChromaDB
    - sentence-transformers para embeddings
    - FinancialDocumentProcessor (10-K, 10-Q, earnings, news)
    - ingest_document(), query(), get_trading_insights()
    - Persistencia en ./chroma_db
    - Endpoints: /rag/*

[x] Implementar core/whisper_transcriber.py
    - WhisperTranscriber con faster-whisper
    - transcribe(), transcribe_fomc(), transcribe_earnings_call()
    - Análisis hawkish/dovish para FOMC
    - Detección de speakers
    - Endpoints: /transcribe/*

[ ] Tests unitarios para los 3 módulos
```

**Dependencias:** Requiere Fase 1 completada (data_manager).

---

## 🎨 AGENTE 3: Frontend React Agent

> Responsable del dashboard Next.js con las 9 pestañas y el sistema multi-agente en TypeScript.

### Sprint 1 — Estructura Base (Fase 8)
```
[x] Configurar Next.js 16 + React 19 + TypeScript 5 + Tailwind 4
[x] Instalar shadcn/ui + Radix UI
[x] Crear src/app/layout.tsx
    - Metadata SEO, providers, dark mode
[x] Crear src/app/globals.css
    - Design tokens, dark mode, animaciones
[x] Configurar next.config.ts
    - API proxy rewrites a localhost:3031
[x] Instalar componentes shadcn: Button, Card, Tabs, Input, Dialog, Select, Table, Badge, Progress
```

### Sprint 2 — Dashboard 9 Pestañas (Fase 9)
```
[x] Crear src/app/page.tsx con TabSystem
[x] Tab 1: Pipeline — Formulario + stats + monkey test
[x] Tab 2: Reglas — IF-THEN rules table
[x] Tab 3: Validación — Monkey test + badge pass/fail
[x] Tab 4: Capital — Kelly + Vince LSPT
[x] Tab 5: Sentiment — FinBERT gauge + entidades
[x] Tab 6: RAG — Upload + chat queries
[x] Tab 7: Audio — Whisper + análisis FOMC
[x] Tab 8: Trading — Alpaca panel + órdenes
[x] Tab 9: Logs — Stream filtrable
```

### Sprint 3 — Multi-Agente TypeScript (Fase 10)
```
[ ] src/trading/agents/market-analyst.ts
[ ] src/trading/agents/risk-manager.ts
[ ] src/trading/agents/execution.ts
[ ] src/trading/agents/sentiment.ts
[ ] src/trading/orchestrator/workflow.ts (LangGraph)
[ ] src/trading/tools/market-data.ts
[ ] src/trading/prompts/*.ts
[ ] src/trading/types/*.ts
[ ] src/hooks/ (React hooks para API)
[ ] src/lib/ (API client)
```

---

## 🗄️ AGENTE 4: Database Agent

> Responsable del schema de base de datos y migraciones.

### Sprint Único (Fase 11)
```
[ ] Diseñar schema Prisma con modelos:
    - Strategy (id, name, rules, params, created_at)
    - Rule (id, condition, action, confidence, strategy_id)
    - BacktestResult (id, strategy_id, metrics_json, equity_curve)
    - Signal (id, strategy_id, type, symbol, timestamp, confidence)
    - Trade (id, signal_id, side, qty, price, status, filled_at)
    - SentimentLog (id, text, score, label, created_at)
    - Document (id, content_hash, doc_type, chunks_count, created_at)
    - TranscriptionLog (id, audio_file, text, analysis_json, created_at)
[ ] Crear migración inicial
[ ] Crear seed data para testing
[ ] Generar Prisma Client
```

**Dependencias:** Requiere Fase 0 completada.

---

## 🐳 AGENTE 5: DevOps Agent

> Responsable de infraestructura, Docker, CI/CD y seguridad.

### Sprint 1 — Docker y Orquestación (Fase 0 + 12)
```
[ ] Crear Dockerfile multi-stage
    - Stage 1: Backend Python (3.11-slim + requirements)
    - Stage 2: Frontend Next.js (node:20-alpine + build)
[ ] Crear docker-compose.yml
    - Service: backend (puerto 3031)
    - Service: frontend (puerto 3000)
    - Service: caddy (puertos 80/443)
    - Volúmenes: chroma_db, db, upload
[ ] Crear Caddyfile
    - Reverse proxy /api → backend:3031
    - Proxy / → frontend:3000
    - SSL automático
```

### Sprint 2 — Seguridad y Monitoreo (Fase 12)
```
[ ] Rate limiting por IP (Caddy/middleware)
[ ] CORS configurado correctamente
[ ] Health checks en docker-compose
[ ] Logging centralizado (stdout → archivo)
[ ] Crear .github/workflows/ci.yml
    - Lint + test backend (pytest)
    - Lint + build frontend
    - Docker build check
```

---

## ✅ AGENTE 6: QA Agent

> Responsable de testing completo del sistema.

### Sprint Único (Fase 13)
```
[ ] Tests unitarios Python (pytest):
    - test_data_manager.py
    - test_indicators.py
    - test_rule_extractor.py
    - test_synthetic_data.py
    - test_monkey_test.py
    - test_money_management.py
    - test_fuzzy_system.py
    - test_advanced_validation.py
    - test_genetic_programming.py
    - test_finbert_sentiment.py
    - test_rag_system.py
    - test_whisper_transcriber.py
    - test_alpaca_trader.py
    - test_backtest_engine.py

[ ] Tests de integración:
    - test_pipeline.py (pipeline completo)
    - test_api_endpoints.py (100+ endpoints)

[ ] Tests E2E Frontend:
    - e2e/dashboard.spec.ts
    - e2e/trading.spec.ts
    - e2e/pipeline.spec.ts

[ ] Tests de Performance:
    - Carga concurrente en endpoints críticos
    - Benchmarks de backtesting
    - Tiempos de respuesta NLP

[ ] Revisión de Seguridad:
    - OWASP Top 10 checklist
    - API keys no expuestas
    - Input validation
    - SQL injection prevention
```

**Dependencias:** Requiere Fases 0-12 completadas.

---

## 📅 Timeline Sugerido

```
Semana 1-2:  Fase 0 (todos) + Fase 1 (Backend) + Fase 8 (Frontend)
Semana 3-4:  Fases 2,3 (Backend) + Fase 5 (NLP/AI) en paralelo
Semana 5-6:  Fases 4,6 (Backend) + Fase 9 (Frontend) en paralelo
Semana 7-8:  Fase 7 (Backend) + Fase 10 (Frontend) + Fase 11 (Database)
Semana 9:    Fase 12 (DevOps) + Fase 13 (QA)
Semana 10:   Fase 14 (Docs) + Bug fixes + Deploy
```
