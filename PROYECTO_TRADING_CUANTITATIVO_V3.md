# 🚀 PROYECTO: Sistema de Trading Cuantitativo Multi-Agente v3.0

## 📋 Resumen Ejecutivo

Este es un sistema completo de trading cuantitativo que implementa:
- **Extracción de Reglas (Antolí)**: Decision Trees + Meta-Labeling + XGBoost
- **Money Management (Scherman)**: Kelly Criterion + Ralph Vince LSPT + Risk Parity
- **Validación Avanzada**: Monkey Test + White's Reality Check + Hansen SPA + CPCV
- **FinBERT**: Análisis de sentimiento financiero
- **RAG System**: Vector store con ChromaDB + embeddings
- **Whisper**: Transcripción de audio FOMC/earnings calls
- **Alpaca Trading**: Trading en vivo (stocks + crypto)

---

## 🏗️ ARQUITECTURA DEL PROYECTO

```
/home/z/my-project/
├── 📁 mini-services/
│   └── 📁 quant-service/           # Servicio Python FastAPI (Puerto 3031)
│       ├── main.py                  # API principal (~1200 líneas, 100+ endpoints)
│       ├── requirements.txt         # Dependencias Python
│       ├── pyproject.toml
│       └── 📁 core/                 # Módulos core del sistema
│           ├── __init__.py          # Exports de todos los módulos
│           ├── data_manager.py      # Gestión de datos (yfinance)
│           ├── indicators.py        # Indicadores técnicos (RSI, MACD, BB, ATR)
│           ├── rule_extractor.py    # Extracción de reglas (Decision Trees)
│           ├── synthetic_data.py    # Generación de datos sintéticos
│           ├── monkey_test.py       # Monkey Test validation
│           ├── money_management.py  # Kelly/Vince/Risk Parity
│           ├── backtest_engine.py   # Motor de backtesting
│           ├── fuzzy_system.py      # Sistema de lógica difusa
│           ├── advanced_validation.py # WRC, SPA, CPCV, Permutation
│           ├── genetic_programming.py # NSGA-II strategy evolution
│           ├── finbert_sentiment.py # ⭐ NUEVO: Análisis de sentimiento
│           ├── rag_system.py        # ⭐ NUEVO: RAG con ChromaDB
│           ├── whisper_transcriber.py # ⭐ NUEVO: Transcripción audio
│           └── alpaca_trader.py     # ⭐ NUEVO: Trading en vivo
│
├── 📁 src/                          # Frontend Next.js
│   ├── 📁 app/
│   │   ├── page.tsx                 # Dashboard principal (9 pestañas)
│   │   ├── layout.tsx               # Layout global
│   │   ├── globals.css              # Estilos globales
│   │   └── 📁 api/                  # API routes
│   ├── 📁 components/ui/            # shadcn/ui components
│   ├── 📁 trading/                  # Sistema multi-agente TypeScript
│   │   ├── index.ts                 # Exports
│   │   ├── 📁 agents/               # Agentes especializados
│   │   ├── 📁 orchestrator/         # Orquestador de agentes
│   │   ├── 📁 tools/                # Herramientas de mercado
│   │   ├── 📁 prompts/              # Prompts para LLMs
│   │   ├── 📁 types/                # Tipos TypeScript
│   │   └── 📁 utils/                # Utilidades
│   ├── 📁 hooks/                    # React hooks
│   └── 📁 lib/                      # Librerías cliente
│
├── 📁 prisma/                       # Schema de base de datos
├── 📁 public/                       # Assets estáticos
├── 📁 db/                           # Base de datos
├── 📁 download/                     # Archivos generados
├── 📁 upload/                       # Archivos subidos por usuario
├── package.json                     # Dependencias Node.js
├── tsconfig.json                    # Config TypeScript
├── tailwind.config.ts               # Config Tailwind
├── next.config.ts                   # Config Next.js
├── Caddyfile                        # Config del servidor
└── README.md                        # Documentación
```

---

## 🔧 STACK TECNOLÓGICO

### Backend (Python - Puerto 3031)
```python
# requirements.txt
fastapi>=0.109.0
uvicorn>=0.27.0
pydantic>=2.5.0
numpy>=1.26.0
pandas>=2.1.0
yfinance>=0.2.35
pandas-ta>=0.3.14b0
scikit-learn>=1.4.0
xgboost>=2.0.3
scipy>=1.12.0
vectorbt>=0.26.0
numba>=0.58.0
hmmlearn>=0.3.0

# Nuevas funcionalidades
transformers>=4.36.0      # FinBERT
torch>=2.1.0              # PyTorch
sentence-transformers>=2.2.0  # Embeddings
chromadb>=0.4.22          # Vector store
openai-whisper>=20231117  # Transcripción
faster-whisper>=0.10.0    # Transcripción optimizada
alpaca-trade-api>=3.0.0   # Trading en vivo
```

### Frontend (Next.js - Puerto 3000)
```json
// Dependencias principales
"next": "^16.1.1",
"react": "^19.0.0",
"typescript": "^5",
"tailwindcss": "^4",
"@radix-ui/react-*": "latest",  // shadcn/ui
"recharts": "^2.15.4",
"z-ai-web-dev-sdk": "^0.0.17",
"langchain": "^1.2.31",
"@langchain/*": "latest",
"prisma": "^6.11.1"
```

---

## 📡 API ENDPOINTS (FastAPI - Puerto 3031)

### Core Endpoints
```
GET  /                           # Service status
GET  /health                     # Health check

# Data
POST /data/fetch                 # Fetch historical data
POST /data/indicators            # Calculate technical indicators

# Rule Extraction (Antolí)
POST /rules/extract              # Extract trading rules
POST /rules/meta-label           # Apply meta-labeling

# Synthetic Data & Validation
POST /synthetic/generate         # Generate synthetic paths
POST /monkey-test/run            # Run monkey test
POST /validation/full            # Full validation pipeline

# Money Management (Scherman)
POST /money-management/optimize  # Optimize allocation
POST /money-management/kelly     # Calculate Kelly Criterion
POST /money-management/vince-lspt # Calculate Vince LSPT

# Fuzzy Logic
POST /fuzzy/signal               # Generate fuzzy signal
POST /fuzzy/explain              # Explain fuzzy signal

# Advanced Validation
POST /validation/white-reality-check   # White's Reality Check
POST /validation/hansen-spa            # Hansen SPA test
POST /validation/cpcv                  # Combinatorial Purged CV
POST /validation/permutation-test      # Permutation test
POST /validation/gt-score              # GT-Score consistency
POST /validation/comprehensive         # All validation tests

# Genetic Programming
POST /gp/generate-strategy       # Generate random strategy
POST /gp/evolve                  # Evolve strategies (NSGA-II)
POST /gp/evaluate                # Evaluate strategy

# Full Pipeline
POST /pipeline/analyze           # Run complete analysis
GET  /pipeline/results           # Get last results
```

### NUEVOS Endpoints (v3.0)

```
# FinBERT Sentiment
POST /sentiment/analyze          # Analyze single text
POST /sentiment/analyze-batch    # Analyze multiple texts
POST /sentiment/news             # Analyze news headline
POST /sentiment/earnings-call    # Analyze earnings call
POST /sentiment/index            # Calculate sentiment index

# RAG System
POST /rag/ingest                 # Ingest document
POST /rag/query                  # Query RAG system
POST /rag/trading-insights       # Get trading insights
GET  /rag/stats                  # Get RAG statistics

# Whisper Transcription
POST /transcribe/audio           # Transcribe audio file
POST /transcribe/fomc            # Transcribe FOMC speech
POST /transcribe/earnings        # Transcribe earnings call

# Alpaca Trading
GET  /trading/account            # Get account info
GET  /trading/positions          # Get open positions
POST /trading/buy                # Execute buy order
POST /trading/sell               # Execute sell order
POST /trading/order              # Submit custom order
POST /trading/close-position     # Close position
GET  /trading/orders             # Get orders
POST /trading/cancel-order       # Cancel order
GET  /trading/market-hours       # Get market hours
POST /trading/execute-signal     # Execute framework signal
GET  /trading/performance        # Get performance summary
```

---

## 📦 MÓDULOS CORE (Python)

### 1. FinBERT Sentiment (`finbert_sentiment.py`)

```python
class FinBERTSentimentAnalyzer:
    """
    Analizador de sentimiento financiero usando FinBERT
    
    Features:
    - Análisis con transformers o fallback léxico
    - Detección de entidades financieras
    - Relevancia de mercado
    - Análisis de earnings calls
    """
    
    def analyze(self, text: str) -> SentimentResult
    def analyze_batch(self, texts: List[str]) -> List[SentimentResult]
    def analyze_news_headline(self, headline: str) -> Dict
    def analyze_earnings_call(self, transcript: str) -> Dict
    def get_sentiment_index(self, news_items: List) -> Dict
```

### 2. RAG System (`rag_system.py`)

```python
class RAGSystem:
    """
    Sistema RAG para recuperación de documentos financieros
    
    Features:
    - ChromaDB vector store
    - Sentence-transformers embeddings
    - Procesamiento de 10-K, 10-Q, earnings calls
    - Búsqueda semántica
    """
    
    def ingest_document(self, content: str, doc_type: str) -> int
    def query(self, question: str, n_results: int) -> RetrievalResult
    def get_trading_insights(self, symbol: str) -> Dict
    def get_stats(self) -> Dict

class FinancialDocumentProcessor:
    """Procesador especializado para documentos financieros"""
    
    def process(self, content: str, doc_type: str) -> List[Document]
    # Tipos soportados: 10k, 10q, earnings_call, news, research_report
```

### 3. Whisper Transcriber (`whisper_transcriber.py`)

```python
class WhisperTranscriber:
    """
    Transcriptor de audio con Whisper
    
    Features:
    - Faster-Whisper (optimizado) o OpenAI Whisper
    - Transcripción FOMC con análisis hawkish/dovish
    - Transcripción de earnings calls
    - Detección de speakers
    """
    
    def transcribe(self, audio_input) -> TranscriptionResult
    def transcribe_fomc(self, audio_input) -> Dict  # + análisis de política
    def transcribe_earnings_call(self, audio_input) -> Dict
```

### 4. Alpaca Trader (`alpaca_trader.py`)

```python
class AlpacaTrader:
    """
    Agente de trading con Alpaca API
    
    Features:
    - Paper y Live trading
    - Stocks y Crypto
    - Órdenes: market, limit, stop, trailing_stop
    - Integración con framework multi-agente
    """
    
    def get_account(self) -> Dict
    def get_positions(self) -> List[Position]
    def submit_order(self, symbol, qty, side, type) -> Order
    def buy_market(self, symbol, qty) -> Order
    def sell_market(self, symbol, qty) -> Order
    def set_stop_loss(self, symbol, stop_price) -> Order
    def execute_signal(self, signal: Dict) -> Order  # Integración framework

class AlpacaTradingAgent:
    """Agente completo con estrategia integrada"""
    
    def run_strategy(self, signals: List[Dict]) -> Dict
    def rebalance_portfolio(self, target_allocation: Dict) -> Dict
    def get_performance_summary(self) -> Dict
```

### 5. Money Management (`money_management.py`)

```python
class MoneyManager:
    """
    Gestión institucional de capital (Scherman)
    
    Métodos:
    - Kelly Criterion (Standard & Fractional)
    - Ralph Vince LSPT
    - Risk Parity
    - Mean-Variance (Markowitz)
    """
    
    def optimize(self, strategies, total_capital, method) -> Dict
    def calculate_kelly(self, returns, method) -> Dict
    def calculate_vince_lspt(self, returns) -> Dict
```

### 6. Advanced Validation (`advanced_validation.py`)

```python
class WhitesRealityCheck:
    """White's Reality Check para data snooping bias"""
    
class HansenSPA:
    """Superior Predictive Ability test (mejorado sobre WRC)"""
    
class CombinatorialPurgedCV:
    """CPCV para backtesting sin data leakage"""
    
class PermutationTest:
    """Test de permutación para detección de suerte"""

class AdvancedValidator:
    """Validador que combina todos los tests"""
    
    def validate_strategy(self, returns) -> Dict
    def validate_multiple_strategies(self, strategy_returns) -> Dict
```

### 7. Genetic Programming (`genetic_programming.py`)

```python
class StrategyGenerator:
    """Generador de estrategias con GP"""
    
    def random_individual(self) -> Individual
    def evaluate_strategy(self, individual, data) -> Tuple[signals, metrics]

class NSGA2:
    """
    NSGA-II para optimización multi-objetivo
    
    Objetivos:
    - Maximizar Sharpe Ratio
    - Minimizar Maximum Drawdown
    - Maximizar Win Rate
    - Minimizar Complejidad
    """
    
    def optimize(self, data) -> List[Individual]  # Pareto front
```

---

## 🖥️ FRONTEND (Next.js Dashboard)

### Dashboard Principal (`src/app/page.tsx`)

```tsx
// 9 Pestañas del Dashboard:
// 1. Pipeline    - Ejecución del pipeline completo
// 2. Reglas      - Reglas extraídas (IF-THEN)
// 3. Validación  - Monkey test + synthetic data
// 4. Capital     - Asignación Kelly/Vince
// 5. Sentiment   - FinBERT análisis
// 6. RAG         - Sistema RAG
// 7. Audio       - Whisper transcripción
// 8. Trading     - Alpaca trading
// 9. Logs        - Logs del sistema

// Estado principal
const [config, setConfig] = useState({
  symbol: 'SPY',
  startDate: '2020-01-01',
  nSyntheticPaths: 100,
  nMonkeys: 1000,
  maxDrawdown: 20,
  totalCapital: 100000,
});

// Funciones principales
runFullAnalysis()     // Pipeline completo
analyzeSentiment()    // FinBERT
queryRAG()           // RAG system
transcribeAudio()    // Whisper
executeBuy/Sell()    // Alpaca
```

### Sistema Multi-Agente (`src/trading/`)

```typescript
// Agents: Agentes especializados
// - MarketAnalystAgent
// - RiskManagerAgent  
// - ExecutionAgent
// - SentimentAgent

// Orchestrator: Coordinación de agentes
// - Workflow con LangGraph
// - Estado compartido
// - Comunicación entre agentes

// Tools: Herramientas de mercado
// - market-data.ts: Datos en tiempo real
```

---

## 🚀 INSTRUCCIONES DE DESPLIEGUE

### 1. Requisitos Previos

```bash
# Sistema
- Node.js 20+
- Python 3.11+
- Bun (package manager)
- CUDA (opcional, para GPU)

# APIs (opcional para funcionalidad completa)
- ALPACA_API_KEY
- ALPACA_API_SECRET
- OPENAI_API_KEY (para Whisper API)
```

### 2. Instalación

```bash
# Frontend
cd /home/z/my-project
bun install

# Backend Python
cd mini-services/quant-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Ejecución

```bash
# Terminal 1: Backend Python (Puerto 3031)
cd mini-services/quant-service
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 3031 --reload

# Terminal 2: Frontend Next.js (Puerto 3000)
cd /home/z/my-project
bun run dev
```

### 4. Variables de Entorno (.env)

```env
# Alpaca Trading
ALPACA_API_KEY=your_key
ALPACA_API_SECRET=your_secret

# OpenAI (para Whisper API)
OPENAI_API_KEY=your_key

# Database (si aplica)
DATABASE_URL=postgresql://...

# LangChain (para agentes)
LANGCHAIN_API_KEY=your_key
```

### 5. Producción (Docker)

```dockerfile
# Dockerfile sugerido
FROM python:3.11-slim AS backend
WORKDIR /app
COPY mini-services/quant-service .
RUN pip install -r requirements.txt
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3031"]

FROM node:20-alpine AS frontend
WORKDIR /app
COPY package.json bun.lock ./
RUN npm install -g bun && bun install
COPY . .
RUN bun run build
CMD ["bun", "run", "start"]
```

---

## 📊 FLUJO DE DATOS

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                          │
│  Dashboard React con 9 pestañas                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY (Next.js API Routes)             │
│  /api/trading-proxy → Proxy al servicio Python                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI - Puerto 3031)               │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │ Data Layer  │→ │ Indicators  │→ │   Rules     │             │
│  │ (yfinance)  │  │ (pandas-ta) │  │ (Antolí)    │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│         │                                     │                 │
│         ▼                                     ▼                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Synthetic  │→ │ Monkey Test │→ │Validation   │             │
│  │    Data     │  │             │  │  (WRC/SPA)  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                │                 │
│         ┌──────────────────────────────────────┘                 │
│         ▼                                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Money     │→ │   Fuzzy     │→ │   Genetic   │             │
│  │ Management  │  │   System    │  │ Programming │             │
│  │  (Scherman) │  │             │  │   (NSGA2)   │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   FinBERT   │  │  RAG System │  │   Whisper   │  ⭐ NUEVO   │
│  │  Sentiment  │  │  (ChromaDB) │  │ Transcriber │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                                 │
│  ┌─────────────┐                                                │
│  │   Alpaca    │  ⭐ NUEVO: Trading en vivo                     │
│  │   Trader    │                                                │
│  └─────────────┘                                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ CHECKLIST PARA PRODUCCIÓN

### Backend Python
- [ ] Instalar todas las dependencias de requirements.txt
- [ ] Configurar variables de entorno (Alpaca, OpenAI)
- [ ] Verificar que el modelo FinBERT se descarga correctamente
- [ ] Crear directorio ./chroma_db para RAG
- [ ] Configurar logging y monitoreo
- [ ] Tests unitarios para cada módulo

### Frontend Next.js
- [ ] `bun install` completo
- [ ] Configurar API proxy en next.config.ts
- [ ] Variables de entorno para APIs
- [ ] Build de producción: `bun run build`
- [ ] Verificar todas las pestañas del dashboard

### Infraestructura
- [ ] Reverse proxy (Caddy/Nginx)
- [ ] SSL/HTTPS
- [ ] Rate limiting
- [ ] Logs centralizados
- [ ] Monitoreo de salud (health checks)
- [ ] Backup de base de datos

### Seguridad
- [ ] API keys en variables de entorno (NO en código)
- [ ] Autenticación para endpoints sensibles
- [ ] Validación de inputs
- [ ] Rate limiting por IP
- [ ] CORS configurado correctamente

---

## 📝 NOTAS IMPORTANTES

1. **Modelos ML**: FinBERT y Whisper se descargan automáticamente en el primer uso (~1GB total)

2. **Alpaca Trading**: Por defecto usa paper trading. Cambiar `paper=False` para live trading (¡con precaución!)

3. **ChromaDB**: Los vectores se persisten en `./chroma_db`. Incluir en backup.

4. **Recursos**: 
   - Mínimo: 4GB RAM, 2 CPU
   - Recomendado: 8GB RAM, 4 CPU (para FinBERT + Whisper)

5. **Logs**: Revisar `quant-service.log` y `dev.log` para debugging

---

## 🔗 ENDPOINTS DE EJEMPLO

```bash
# Health check
curl http://localhost:3031/health

# Análisis de sentimiento
curl -X POST http://localhost:3031/sentiment/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "Apple beats earnings expectations with record revenue"}'

# Query RAG
curl -X POST http://localhost:3031/rag/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the outlook for tech stocks?", "n_results": 5}'

# Trading account
curl http://localhost:3031/trading/account

# Buy order
curl -X POST http://localhost:3031/trading/buy \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "qty": 10}'

# Full pipeline
curl -X POST http://localhost:3031/pipeline/analyze \
  -H "Content-Type: application/json" \
  -d '{"symbol": "SPY", "start_date": "2020-01-01", "total_capital": 100000}'
```

---

**Documento generado para migración a Google Antigravity**
**Versión: 3.0.0**
**Fecha: 2025-03-13**
