function extractCleanTopic(message) {
    let clean = String(message || '')
        .replace(/^(?:(?:please|kripya|bhaiya|sir|can you|could you|btao|batao|batayein|dikhao|bnao|banao|generate|create|visualize|make|draw|show)\s+)+/gi, '')
        .replace(/\b(diagram|flowcharts?|architecture|system design|infographics?|roadmaps?|kroki|graphs?|charts?|definition|kya hai|kaise|kaise karein|samjhao|code|example|batao|banao|chahiye|dikhao|kro|karo|bhej|bnao|btao)\b/gi, '')
        .replace(/^\s*(?:of|for|about|on|ka|ki|ke)\s+/gi, '')
        .replace(/[?.,!]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    return clean || 'Distributed Application';
}

function detectDomain(message) {
    const q = String(message || '').toLowerCase();
    if (/\b(login|auth|jwt|oauth|signup|sign in|session|password|token|bearer|sso|credentials|cookie|mfa|otp)\b/i.test(q)) {
        return 'auth';
    }
    if (/\b(ecommerce|e-commerce|cart|checkout|payment|stripe|razorpay|order|invoice|hyperswitch|billing|inventory|shop|store)\b/i.test(q)) {
        return 'ecommerce';
    }
    if (/\b(machine learning|deep learning|ml|ai|artificial intelligence|llm|rag|vector|embedding|neural|nlp|computer vision|transformer|pytorch|tensorflow|scikit|model training)\b/i.test(q)) {
        return 'ml_ai';
    }
    if (/\b(devops|ci\/cd|cicd|docker|kubernetes|k8s|jenkins|github actions|pipeline|terraform|ansible|deploy|helm|cluster|container)\b/i.test(q)) {
        return 'devops';
    }
    if (/\b(full stack|fullstack|web dev|web development|frontend and backend)\b/i.test(q)) {
        return 'fullstack';
    }
    if (/\b(python|django|fastapi|flask|pip)\b/i.test(q)) {
        return 'python';
    }
    if (/\b(binary search tree|bst|binary search|dsa|tree node|binary tree|avl tree|graph traversal|directed graph|graph bfs|graph dfs|linked list|sorting|quicksort|mergesort|hashmap|dynamic programming|\bdp\b|heap|recursion|sliding window|two pointer|stack and queue|call stack)\b/i.test(q)) {
        return 'dsa';
    }
    if (/\b(database|db|postgres|postgresql|mongodb|mysql|redis|cache|caching|kafka|sharding|replication|master-slave|read replica|acid|sql|nosql|query optimization)\b/i.test(q)) {
        return 'database';
    }
    if (/\b(cyber security|security|firewall|waf|zero-trust|zero trust|xss|sqli|penetration testing|pen testing|hacker|hacking|ddos|csrf|malware|vulnerability)\b/i.test(q)) {
        return 'security';
    }
    if (/\b(network|networking|dns|http|https|osi|cdn|websocket|tcp|udp|load balancer|reverse proxy|ip address|subnet)\b/i.test(q)) {
        return 'networking';
    }
    if (/\b(isro|satellite|orbit|space|ground station|telemetry|payload|rocket|sensor grid|propulsion|spacecraft)\b/i.test(q)) {
        return 'isro';
    }
    if (/\b(blockchain|web3|crypto|ethereum|solidity|smart contract|bitcoin|defi|nft|mempool|gas fee|consensus)\b/i.test(q)) {
        return 'blockchain';
    }
    if (/\b(react|frontend|nextjs|next\.js|redux|vue|angular|virtual dom|component lifecycle|props|state management|hooks|tailwind|css flex)\b/i.test(q)) {
        return 'frontend';
    }
    if (/\b(bank|banking|finance|fintech|transaction|ledger|double-entry|2pc|two phase commit|atm)\b/i.test(q)) {
        return 'banking';
    }
    return 'custom';
}

function generateTailoredDiagram(domain, cleanTopic) {
    if (domain === 'auth') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#fff7ed", color="#ea580c", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  User [label="Client / Mobile App", fillcolor="#f8fafc", color="#94a3b8"];
  Gateway [label="API Gateway\\n(Rate Limiter & SSL Proxy)"];
  AuthService [label="Auth Microservice\\n(Bcrypt & JWT Sign)", fillcolor="#fef3c7", color="#d97706"];
  RedisCache [label="Redis Token Store\\n(Sub-ms JTI Expiry Check)", shape=cylinder, fillcolor="#f0fdf4", color="#16a34a"];
  UserDB [label="PostgreSQL DB\\n(Hashed Salt Credentials)", shape=cylinder, fillcolor="#eff6ff", color="#2563eb"];

  User -> Gateway [label="1. POST /api/auth/login"];
  Gateway -> AuthService [label="2. Forward Request"];
  AuthService -> UserDB [label="3. Verify Email/Hash"];
  UserDB -> AuthService [label="4. Record Validated"];
  AuthService -> RedisCache [label="5. Store Active Session"];
  AuthService -> User [label="6. Return Signed JWT Bearer"];
}
\`\`\``;
    }

    if (domain === 'ecommerce') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#fff7ed", color="#ff6b35", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Shopper [label="Shopper UI", fillcolor="#f8fafc", color="#94a3b8"];
  CartService [label="Cart & Order Service\\n(Item Pricing & Tax)"];
  PaymentSwitch [label="Payment Orchestrator\\n(Hyperswitch / Stripe API)", fillcolor="#fef3c7", color="#d97706"];
  BankGateway [label="Card / UPI Bank Gateway\\n(3DS / OTP Verification)", fillcolor="#f0fdf4", color="#16a34a"];
  InventoryDB [label="Inventory & Order DB\\n(Stock Decrement)", shape=cylinder, fillcolor="#eff6ff", color="#2563eb"];
  EventBus [label="Kafka Event Stream\\n(OrderPlaced Event)", fillcolor="#faf5ff", color="#9333ea"];

  Shopper -> CartService [label="Checkout"];
  CartService -> PaymentSwitch [label="Create Payment Intent"];
  PaymentSwitch -> BankGateway [label="Process Authorization"];
  BankGateway -> PaymentSwitch [label="Settlement OK"];
  PaymentSwitch -> InventoryDB [label="Confirm Order"];
  PaymentSwitch -> EventBus [label="Publish Event"];
}
\`\`\``;
    }

    if (domain === 'ml_ai') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#eff6ff", color="#2563eb", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Query [label="User Prompt / Query", fillcolor="#f8fafc", color="#94a3b8"];
  Embedder [label="Embedding Engine\\n(Text-Embedding-3)"];
  VectorDB [label="Vector Store (Milvus/Pinecone)\\n(Cosine Similarity Search)", shape=cylinder, fillcolor="#fef3c7", color="#d97706"];
  Retriever [label="Context Synthesizer\\n(Reranking & Chunk Prep)"];
  LLM [label="GenAI Foundation LLM\\n(Llama 3.3 / Gemini Flash)", fillcolor="#f0fdf4", color="#16a34a"];
  Response [label="Streaming Answer with Citations", fillcolor="#fff7ed", color="#ea580c"];

  Query -> Embedder [label="Raw Text"];
  Embedder -> VectorDB [label="Dense Vector"];
  VectorDB -> Retriever [label="Top-K Relevant Chunks"];
  Retriever -> LLM [label="Augmented Prompt"];
  LLM -> Response [label="Inference Stream"];
}
\`\`\``;
    }

    if (domain === 'devops') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#f0fdf4", color="#16a34a", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Git [label="Git Commit & Push", fillcolor="#f8fafc", color="#94a3b8"];
  CI [label="GitHub Actions CI\\n(Pytest, ESLint, Trivy Scan)"];
  Builder [label="Docker Multi-Stage Build\\n(Production Image Creation)", fillcolor="#eff6ff", color="#2563eb"];
  Registry [label="Container Registry\\n(AWS ECR / Docker Hub)", shape=cylinder, fillcolor="#fef3c7", color="#d97706"];
  GitOps [label="ArgoCD / Helm Engine\\n(Sync Manifests)"];
  K8s [label="Kubernetes Cluster\\n(Zero-Downtime Rolling Update)", fillcolor="#faf5ff", color="#9333ea"];

  Git -> CI [label="Webhook Trigger"];
  CI -> Builder [label="Tests Passed"];
  Builder -> Registry [label="Push Image Tag"];
  Registry -> GitOps [label="Version Bump"];
  GitOps -> K8s [label="Deploy Pods"];
}
\`\`\``;
    }

    if (domain === 'dsa') {
        return `\`\`\`kroki:graphviz
digraph BST {
  node [shape=circle, style="filled", fillcolor="#eff6ff", color="#2563eb", fontname="Helvetica", fontsize=12, width=0.6];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  root [label="50", fillcolor="#fef3c7", color="#d97706"];
  n30 [label="30"];
  n70 [label="70"];
  n20 [label="20"];
  n40 [label="40"];
  n60 [label="60"];
  n80 [label="80"];

  root -> n30 [label="Left (< 50)"];
  root -> n70 [label="Right (> 50)"];
  n30 -> n20 [label="Left (< 30)"];
  n30 -> n40 [label="Right (> 30)"];
  n70 -> n60 [label="Left (< 70)"];
  n70 -> n80 [label="Right (> 70)"];
}
\`\`\``;
    }

    if (domain === 'database') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#eff6ff", color="#2563eb", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  AppServer [label="Application Backend", fillcolor="#f8fafc", color="#94a3b8"];
  RedisCache [label="Redis In-Memory Cache\\n(Sub-ms Cache-Aside)", shape=cylinder, fillcolor="#f0fdf4", color="#16a34a"];
  PrimaryDB [label="Primary PostgreSQL Master\\n(Persistent ACID Writes & WAL)", shape=cylinder, fillcolor="#fef3c7", color="#d97706"];
  Replica1 [label="Read Replica 1\\n(Query Offloading)", shape=cylinder];
  Replica2 [label="Read Replica 2\\n(Query Offloading)", shape=cylinder];
  KafkaCDC [label="Kafka Debezium CDC\\n(Change Data Capture)", fillcolor="#faf5ff", color="#9333ea"];

  AppServer -> RedisCache [label="1. Check Cache"];
  AppServer -> PrimaryDB [label="2. Direct Writes"];
  PrimaryDB -> Replica1 [label="Replication Stream"];
  PrimaryDB -> Replica2 [label="Replication Stream"];
  PrimaryDB -> KafkaCDC [label="Stream WAL Events"];
}
\`\`\``;
    }

    if (domain === 'security') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#fff1f2", color="#e11d48", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  PublicTraffic [label="Public Client Traffic", fillcolor="#f8fafc", color="#94a3b8"];
  WAF [label="Cloudflare WAF & DDoS Shield\\n(Bot & Signature Filter)"];
  RateLimiter [label="Distributed Rate Limiter\\n(Token Bucket / Leaky Bucket)"];
  ZeroTrust [label="Zero-Trust Identity Gateway\\n(Mutual TLS & JWT Claims)", fillcolor="#fef3c7", color="#d97706"];
  Microservice [label="Hardened Internal Service", fillcolor="#f0fdf4", color="#16a34a"];
  SIEM [label="SIEM Audit Logger\\n(Real-Time Threat Detection)", shape=cylinder, fillcolor="#eff6ff", color="#2563eb"];

  PublicTraffic -> WAF [label="Ingress HTTPS"];
  WAF -> RateLimiter [label="Traffic Clean"];
  RateLimiter -> ZeroTrust [label="Within Quota"];
  ZeroTrust -> Microservice [label="Authenticated"];
  Microservice -> SIEM [label="Audit Trail Log"];
}
\`\`\``;
    }

    if (domain === 'networking') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#eff6ff", color="#2563eb", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Browser [label="Browser Client", fillcolor="#f8fafc", color="#94a3b8"];
  DNS [label="Recursive DNS Resolver\\n(8.8.8.8 / 1.1.1.1)"];
  CDN [label="CDN Edge PoP\\n(Cached Static Assets & SSL)", fillcolor="#fef3c7", color="#d97706"];
  Proxy [label="Reverse Proxy (NGINX)\\n(TLS 1.3 Termination)"];
  AppServer [label="Origin Web Application", fillcolor="#f0fdf4", color="#16a34a"];

  Browser -> DNS [label="1. Resolve Domain"];
  DNS -> Browser [label="2. Return A/AAAA IP"];
  Browser -> CDN [label="3. Request URL"];
  CDN -> Proxy [label="4. Cache Miss Forward"];
  Proxy -> AppServer [label="5. HTTP/2 Upstream"];
}
\`\`\``;
    }

    if (domain === 'isro') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#faf5ff", color="#9333ea", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Payload [label="Spacecraft Payload Sensors\\n(Spectrometer & Gyro)"];
  OBC [label="Onboard Computer (OBC)\\n(Telemetry Packet Encoding)", fillcolor="#eff6ff", color="#2563eb"];
  Transmitter [label="S-Band Radio Downlink\\n(2.2 GHz Carrier)"];
  Dish [label="Ground Station Parabolic Dish\\n(Ground Relay Station)", fillcolor="#fef3c7", color="#d97706"];
  Decom [label="Telemetry Decom Engine\\n(Doppler & CRC Correction)"];
  MissionControl [label="Mission Operations Dashboard", fillcolor="#f0fdf4", color="#16a34a"];

  Payload -> OBC [label="Sensor Bus"];
  OBC -> Transmitter [label="Encrypted Frames"];
  Transmitter -> Dish [label="RF Downlink"];
  Dish -> Decom [label="Demodulated Bitstream"];
  Decom -> MissionControl [label="Real-time Health Data"];
}
\`\`\``;
    }

    if (domain === 'blockchain') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#fff7ed", color="#ea580c", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  DApp [label="Web3 DApp UI", fillcolor="#f8fafc", color="#94a3b8"];
  Wallet [label="Non-Custodial Wallet\\n(Sign with Secp256k1 Key)"];
  RPC [label="JSON-RPC Node Provider\\n(Infura / Alchemy)", fillcolor="#eff6ff", color="#2563eb"];
  Mempool [label="Mempool Transaction Queue\\n(Gas Price Ordering)", fillcolor="#fef3c7", color="#d97706"];
  EVM [label="EVM Validator Network\\n(Smart Contract Execution)"];
  Ledger [label="Immutable Blockchain Block\\n(Proof of Stake Finality)", shape=cylinder, fillcolor="#f0fdf4", color="#16a34a"];

  DApp -> Wallet [label="1. Prepare Tx"];
  Wallet -> RPC [label="2. eth_sendRawTransaction"];
  RPC -> Mempool [label="3. Broadcast"];
  Mempool -> EVM [label="4. Propose in Block"];
  EVM -> Ledger [label="5. State Root Updated"];
}
\`\`\``;
    }

    if (domain === 'frontend') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#eff6ff", color="#0284c7", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Action [label="User Event (Click / Input)", fillcolor="#f8fafc", color="#94a3b8"];
  Component [label="React Functional Component\\n(JSX Declaration)"];
  StateHook [label="State Hook (useState/Zustand)\\n(Immutable State Update)", fillcolor="#fef3c7", color="#d97706"];
  VirtualDOM [label="Virtual DOM Tree\\n(Diffing & Reconciliation)"];
  Fiber [label="React Fiber Engine\\n(Prioritized Work Slices)", fillcolor="#f0fdf4", color="#16a34a"];
  DOM [label="Browser Real DOM\\n(Batch Paint & Reflow)", fillcolor="#fff7ed", color="#ea580c"];

  Action -> Component [label="Trigger Handler"];
  Component -> StateHook [label="Dispatch Action"];
  StateHook -> VirtualDOM [label="New VDOM Tree"];
  VirtualDOM -> Fiber [label="Compute Patches"];
  Fiber -> DOM [label="Commit Updates"];
}
\`\`\``;
    }

    if (domain === 'banking') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#f0fdf4", color="#16a34a", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Customer [label="Banking App / ATM", fillcolor="#f8fafc", color="#94a3b8"];
  Switch [label="Banking Switch / ISO 8583 Gateway\\n(PIN & MAC Verification)"];
  Coordinator [label="2-Phase Commit Coordinator\\n(Prepare & Commit Phases)", fillcolor="#fef3c7", color="#d97706"];
  FraudEngine [label="Fraud Detection Engine\\n(ML Anomaly Score)", fillcolor="#fff1f2", color="#e11d48"];
  CoreBanking [label="Core Banking Ledger DB\\n(Double-Entry ACID Balance)", shape=cylinder, fillcolor="#eff6ff", color="#2563eb"];
  Notifier [label="SMS & Push Notification Service"];

  Customer -> Switch [label="Transfer Request"];
  Switch -> FraudEngine [label="Risk Check"];
  FraudEngine -> Coordinator [label="Risk Pass"];
  Coordinator -> CoreBanking [label="Execute Double-Entry"];
  CoreBanking -> Notifier [label="Credit/Debit Alert"];
}
\`\`\``;
    }

    if (domain === 'python') {
        return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#eff6ff", color="#0284c7", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  Client [label="Client HTTP Request", fillcolor="#f8fafc", color="#94a3b8"];
  Uvicorn [label="Uvicorn ASGI Server\\n(Asynchronous Event Loop)"];
  FastAPI [label="FastAPI Framework\\n(Path Operations & Middleware)", fillcolor="#fef3c7", color="#d97706"];
  Pydantic [label="Pydantic Schema Validator\\n(Strict Type Coercion)"];
  Database [label="Async SQLAlchemy Engine\\n(Connection Pooling)", shape=cylinder, fillcolor="#f0fdf4", color="#16a34a"];

  Client -> Uvicorn [label="HTTP Request"];
  Uvicorn -> FastAPI [label="ASGI Scope"];
  FastAPI -> Pydantic [label="Validate JSON"];
  Pydantic -> Database [label="Run Query"];
  Database -> Client [label="JSON Response"];
}
\`\`\``;
    }

    const safeTopic = (cleanTopic || 'System Architecture').replace(/["\\]/g, '').slice(0, 30);
    return `\`\`\`kroki:graphviz
digraph G {
  rankdir=LR;
  node [shape=box, style="rounded,filled", fillcolor="#fff7ed", color="#ff6b35", fontname="Helvetica", fontsize=11];
  edge [color="#64748b", fontname="Helvetica", fontsize=10];

  InputSource [label="1. ${safeTopic} Client / Request", fillcolor="#f8fafc", color="#94a3b8"];
  IngestionGateway [label="2. Gateway & Input Validator\\n(Authentication & Schema Check)"];
  CoreEngine [label="3. ${safeTopic} Core Logic\\n(Business Rules & Orchestration)", fillcolor="#fef3c7", color="#d97706"];
  DataStore [label="4. Persistent Storage\\n(State & Transaction Log)", shape=cylinder, fillcolor="#eff6ff", color="#2563eb"];
  DispatchService [label="5. Output & Client Notification", fillcolor="#f0fdf4", color="#16a34a"];

  InputSource -> IngestionGateway [label="Trigger Request"];
  IngestionGateway -> CoreEngine [label="Valid Payload"];
  CoreEngine -> DataStore [label="Persist State"];
  CoreEngine -> DispatchService [label="Emit Result"];
  DispatchService -> InputSource [label="Deliver Callback"];
}
\`\`\``;
}

function generateTailoredInfographic(domain, cleanTopic) {
    if (domain === 'auth') {
        return `\`\`\`infographic
Title: JWT & Zero-Trust Authentication Lifecycle
Step 1: Credential Submission | User submits encrypted email and password through SSL/TLS channel
Step 2: Password Verification | Backend retrieves salt and validates password hash using Bcrypt
Step 3: Cryptographic Token Minting | Server signs stateless JWT access token and refresh token pair
Step 4: Protected API Authorization | Client includes Bearer token in HTTP Authorization header
Step 5: Token Rotation & Invalidation | Redis blacklists compromised tokens and issues rotated credentials
\`\`\``;
    }

    if (domain === 'ecommerce') {
        return `\`\`\`infographic
Title: E-Commerce Order & Payment Fulfillment Pipeline
Step 1: Cart Checkout & Price Lock | Items validated against live inventory and pricing locked with UUID
Step 2: Payment Intent Creation | Orchestrator creates transactional session with payment gateway
Step 3: Webhook Verification | Asynchronous cryptographic signature verification of payment success
Step 4: Inventory Decrement & Ledger | Atomic database decrement prevents double-allocation
Step 5: Event Bus & Logistics Dispatch | Kafka publishes OrderPlaced event triggering invoice and shipping
\`\`\``;
    }

    if (domain === 'ml_ai') {
        return `\`\`\`infographic
Title: End-to-End MLOps & GenAI Pipeline Roadmap
Step 1: Data Ingestion & Sanitization | Clean multimodal dataset and parse raw unstructured text
Step 2: Vectorization & Chunking | Generate semantic embeddings and index into Vector DB with cosine metric
Step 3: Model Training & Fine-Tuning | Supervised fine-tuning (LoRA/QLoRA) on domain specific corpus
Step 4: RAG Retrieval & Prompt Assembly | Dynamic similarity search retrieves top-k chunks for context injection
Step 5: High-Throughput Model Serving | Deploy via vLLM or FastAPI with token streaming and telemetry
\`\`\``;
    }

    if (domain === 'devops') {
        return `\`\`\`infographic
Title: Zero-Downtime DevOps & Cloud CI/CD Roadmap
Step 1: Source Control & Linting | Git push triggers automated linting, type checks, and security scans
Step 2: Unit & Integration Testing | Isolated test containers validate business logic and regressions
Step 3: Immutable Container Packaging | Docker multi-stage build produces minimal vulnerability-free image
Step 4: GitOps Reconciliation | ArgoCD detects new image tag and reconciles declarative K8s manifests
Step 5: Canary Rollout & Observability | Traffic shifted progressively with Prometheus and Grafana monitoring
\`\`\``;
    }

    if (domain === 'dsa') {
        return `\`\`\`infographic
Title: DSA Problem Solving & Tree Operations Mastery
Step 1: Base Invariant & Edge Cases | Handle null roots, single node trees, and boundary conditions
Step 2: Binary Search Property Check | Navigate left for smaller keys and right for larger keys in O(log N)
Step 3: Recursive Traversal Algorithms | Master In-Order (Sorted), Pre-Order, and Post-Order traversals
Step 4: Node Balancing & Rotations | Apply AVL or Red-Black tree rotations to prevent O(N) degradation
Step 5: Space & Time Complexity Proof | Benchmark recursive stack memory O(H) and iteration efficiency
\`\`\``;
    }

    if (domain === 'database') {
        return `\`\`\`infographic
Title: High-Availability Database Scaling Roadmap
Step 1: Normalized Schema & Indexing | Design 3NF relational models with optimized B-Tree compound indexes
Step 2: Cache-Aside Layer | Deploy Redis cluster for sub-millisecond frequent reads with TTL expiration
Step 3: Primary-Replica Replication | Route write queries to Master and scale read queries across Read Replicas
Step 4: Horizontal Table Sharding | Partition massive datasets across discrete database nodes by Shard Key
Step 5: Change Data Capture (CDC) | Stream WAL transaction logs via Debezium and Kafka to data warehouse
\`\`\``;
    }

    if (domain === 'security') {
        return `\`\`\`infographic
Title: Enterprise Cyber Security Defense Roadmap
Step 1: Edge Perimeter Defense | Cloudflare WAF, DDoS mitigation, and SSL/TLS 1.3 protocol enforcement
Step 2: Identity & Access Management | Enforce Multi-Factor Authentication (MFA) and least-privilege RBAC
Step 3: Input Sanitization & Validation | Defense against SQL Injection, XSS, and CSRF using strict schemas
Step 4: Microservice Zero-Trust | Mutual TLS (mTLS) certificate exchange between internal microservices
Step 5: Continuous SIEM & Vulnerability Scanning | Automated penetration testing and SOC incident response
\`\`\``;
    }

    if (domain === 'python') {
        return `\`\`\`infographic
Title: Python Senior Backend Engineer Roadmap
Step 1: Core Python & Memory Model | Deep dive into GIL, generators, list comprehensions, and decorators
Step 2: Object-Oriented & Design Patterns | Abstract base classes, dependency injection, and factory pattern
Step 3: Asynchronous Programming | AsyncIO event loops, coroutines, and task concurrency
Step 4: Production REST APIs with FastAPI | Pydantic data validation, SQLAlchemy ORM, and JWT authentication
Step 5: Testing & Cloud Deployment | Pytest test suites, Docker containerization, and AWS Lambda/ECS
\`\`\``;
    }

    const safeTopic = (cleanTopic || 'Technical Implementation').replace(/["\\]/g, '').slice(0, 35);
    return `\`\`\`infographic
Title: ${safeTopic} Implementation Roadmap
Step 1: Architecture Design & Requirements | Define system boundaries, data contracts, and scalability SLAs
Step 2: Core Engine & Business Logic | Implement robust algorithms, error handlers, and business validation
Step 3: Persistent Data Layer | Design database models, indexes, and caching strategies for low latency
Step 4: Integration & Security Hardening | Add authentication, rate-limiting, CORS, and logging middleware
Step 5: Automated Testing & Deployment | Configure CI/CD pipeline, containerize with Docker, and launch
\`\`\``;
}

function generateTailoredCode(domain, cleanTopic) {
    if (domain === 'auth') {
        return `\`\`\`python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
import os
import jwt
from datetime import datetime, timedelta

app = FastAPI(title="Tech Indro JWT Authentication")

SECRET_KEY = os.environ["JWT_SECRET"]
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@app.post("/api/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    # Verify against bcrypt hashed password in database
    if form_data.username == "student@techindro.com" and form_data.password == "securePassword123":
        token = create_access_token({"sub": form_data.username, "role": "engineer"})
        return {"access_token": token, "token_type": "bearer"}
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

@app.get("/api/protected/profile")
def get_profile(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"status": "authenticated", "user": payload.get("sub"), "role": payload.get("role")}
    except jwt.PyJWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token invalid or expired")
\`\`\``;
    }

    if (domain === 'ecommerce') {
        return `\`\`\`python
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel
from typing import List
import uuid

app = FastAPI(title="Tech Indro E-Commerce Payment Orchestrator")

class OrderItem(BaseModel):
    product_id: str
    quantity: int
    unit_price: float

class CheckoutRequest(BaseModel):
    user_id: str
    items: List[OrderItem]
    currency: str = "INR"

@app.post("/api/checkout/create-session")
def create_checkout_session(payload: CheckoutRequest):
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    total_amount = sum(item.quantity * item.unit_price for item in payload.items)

    payment_intent = {
        "order_id": order_id,
        "amount": total_amount,
        "currency": payload.currency,
        "status": "requires_payment_method",
        "client_secret": f"pi_secret_{uuid.uuid4().hex[:16]}"
    }
    return {"success": True, "order_id": order_id, "payment_session": payment_intent}

@app.post("/api/checkout/webhook")
def payment_webhook(event: dict, x_signature: str = Header(None)):
    if event.get("type") == "payment.succeeded":
        order_id = event["data"]["order_id"]
        return {"status": "success", "order_id": order_id, "inventory": "updated"}
    return {"status": "ignored"}
\`\`\``;
    }

    if (domain === 'dsa') {
        return `\`\`\`python
class TreeNode:
    def __init__(self, val: int):
        self.val = val
        self.left = None
        self.right = None

class BinarySearchTree:
    def __init__(self):
        self.root = None

    def insert(self, val: int):
        if not self.root:
            self.root = TreeNode(val)
            return

        curr = self.root
        while True:
            if val < curr.val:
                if not curr.left:
                    curr.left = TreeNode(val)
                    break
                curr = curr.left
            else:
                if not curr.right:
                    curr.right = TreeNode(val)
                    break
                curr = curr.right

    def search(self, val: int) -> bool:
        curr = self.root
        while curr:
            if curr.val == val:
                return True
            elif val < curr.val:
                curr = curr.left
            else:
                curr = curr.right
        return False

bst = BinarySearchTree()
for num in [50, 30, 70, 20, 40, 60, 80]:
    bst.insert(num)

print("Searching 40:", bst.search(40))
print("Searching 95:", bst.search(95))
\`\`\``;
    }

    if (domain === 'ml_ai') {
        return `\`\`\`python
import numpy as np

class VectorRAGRetriever:
    def __init__(self):
        self.documents = []
        self.embeddings = []

    def add_document(self, doc_id: str, text: str, embedding: np.ndarray):
        self.documents.append({"id": doc_id, "text": text})
        self.embeddings.append(embedding / np.linalg.norm(embedding))

    def retrieve_context(self, query_embedding: np.ndarray, top_k: int = 3):
        norm_query = query_embedding / np.linalg.norm(query_embedding)
        matrix = np.array(self.embeddings)
        scores = np.dot(matrix, norm_query)
        top_indices = np.argsort(scores)[::-1][:top_k]

        results = []
        for idx in top_indices:
            results.append({
                "doc": self.documents[idx]["text"],
                "similarity_score": float(scores[idx])
            })
        return results

retriever = VectorRAGRetriever()
retriever.add_document("doc1", "FastAPI uses Starlette and Pydantic for high performance", np.random.rand(128))
retriever.add_document("doc2", "Kafka handles high throughput distributed event streaming", np.random.rand(128))
top_matches = retriever.retrieve_context(np.random.rand(128), top_k=2)
print("Retrieved Context Chunks:", top_matches)
\`\`\``;
    }

    const funcName = (cleanTopic || 'execute_task').toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 24) || 'process_workflow';
    return `\`\`\`python
from typing import Dict, Any

def ${funcName}(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Production-grade processing pipeline for: ${cleanTopic}
    """
    if not payload:
        raise ValueError("Payload cannot be empty")

    return {
        "topic": "${cleanTopic}",
        "status": "SUCCESS",
        "records_processed": len(payload),
        "execution_metadata": {
            "version": "2.0-production",
            "active": True
        }
    }

result = ${funcName}({"source": "Tech Indro Client", "request_id": "REQ-7749"})
print("Execution Result:", result)
\`\`\``;
}

module.exports = {
    extractCleanTopic,
    detectDomain,
    generateTailoredDiagram,
    generateTailoredInfographic,
    generateTailoredCode
};
