# Vector Databases for RAG

Vector databases store and search high-dimensional embeddings — the backbone of RAG retrieval.

---

## How Vector Search Works

1. Text chunks are converted to vectors (embeddings) at indexing time
2. User query is converted to a vector at query time
3. Database computes similarity between query vector and all stored vectors
4. Returns top-K most similar results

### Distance Metrics

| Metric | Best For | Notes |
|--------|----------|-------|
| **Cosine Similarity** | Text embeddings | Most common for RAG |
| **Dot Product** | Normalized vectors | Fastest computation |
| **L2 (Euclidean)** | Spatial data | Straight-line distance |

### Index Algorithms

| Algorithm | Speed | Accuracy | Memory | Notes |
|-----------|-------|----------|--------|-------|
| **Flat** | Slow | 100% (exact) | High | Brute force, small datasets only |
| **HNSW** | Fast | ~95-99% | Medium-High | Dominant in production |
| **IVF** | Fast | ~95-98% | Medium | Clusters, good for large datasets |
| **PQ** | Fastest | Variable | Low | Compressed vectors, 30x memory savings |

---

## Database Comparison

### Pinecone (Managed SaaS)

- **Type:** Fully managed, serverless, cloud-native
- **Scale:** Auto-scales to billions of vectors
- **Performance:** 7ms p99 latency, sub-100ms at billions of vectors
- **Features:** Native hybrid search, built-in embeddings and reranking, 100K namespaces
- **Pricing:** $0.33/GB storage + operation costs. ~$3,500+/month at 1M vectors
- **Best for:** Zero-ops production, enterprise teams prioritizing reliability
- **Tradeoff:** Vendor lock-in, expensive at scale, no self-hosted option

### Weaviate (Open-source + Managed)

- **Type:** Open-source (BSL license), optional managed cloud
- **Scale:** Efficient to ~50M vectors
- **Performance:** Sub-100ms, ~50ms on 768-dim embeddings
- **Features:** Best-in-class hybrid search (BM25 + vector + metadata), modular vectorizers, GraphQL API, multi-tenancy
- **Pricing:** Free self-hosted. Cloud from $25/month
- **Best for:** Hybrid search applications, teams wanting OSS with managed option
- **Tradeoff:** Higher memory beyond 50M vectors

### Qdrant (Open-source + Managed)

- **Type:** Rust-based, open-source with managed cloud
- **Scale:** Strong under 50M vectors
- **Performance:** 1ms p99 on small datasets, 626 QPS at 1M vectors
- **Features:** Rich JSON payload filtering, native sparse vectors (SPLADE), ColBERT reranking, MMR diversity
- **Pricing:** 1GB free forever. Paid from $25/month
- **Best for:** Budget-conscious teams, complex filtering, edge deployments
- **Tradeoff:** Performance degrades above 50M vectors

### Milvus (Open-source Distributed)

- **Type:** Cloud-native distributed system (Go/C++), Kubernetes-native. Managed via Zilliz Cloud
- **Scale:** Proven at billions of vectors in production
- **Performance:** <10ms latency, <30ms p95 at billions
- **Features:** Streaming indexing (no rebuild pauses), configurable HNSW, multi-tenancy, GPU support
- **Pricing:** Free self-hosted (Apache 2.0). Zilliz Cloud from $99/month
- **Best for:** Billion-scale deployments with engineering capacity
- **Tradeoff:** Significant operational complexity, Kubernetes required

### ChromaDB (Embedded)

- **Type:** Embedded, in-process database (Apache 2.0). Recently rewritten in Rust
- **Scale:** Practical limit ~10M vectors
- **Performance:** Adequate for prototypes, not optimized for scale
- **Features:** NumPy-like Python API, zero config, built-in metadata filtering, collection forking
- **Pricing:** Free
- **Best for:** Rapid prototyping, MVPs, learning, local development
- **Tradeoff:** Not production-grade at scale

### FAISS (Library by Meta)

- **Type:** Similarity search library — NOT a database. No persistence, APIs, or management
- **Scale:** Proven at billions (used at Meta production)
- **Performance:** Sub-ms with GPU acceleration
- **Features:** Multiple index strategies (Flat, IVF, HNSW, PQ), GPU acceleration, Product Quantization compression
- **Pricing:** Free (MIT license)
- **Best for:** Custom billion-scale implementations, GPU research, batch processing
- **Tradeoff:** Must build persistence, APIs, sharding yourself. Index loading can execute arbitrary code (security risk)

### pgvector (PostgreSQL Extension)

- **Type:** PostgreSQL extension adding vector columns and similarity search
- **Scale:** Competitive under 50-100M vectors
- **Performance:** 12ms with HNSW index (192x speedup over sequential scan), 95% recall
- **Features:** Vectors alongside relational data, HNSW indexing, 3 distance metrics, full SQL, ACID transactions
- **Pricing:** Free extension (your PostgreSQL infrastructure cost only)
- **Best for:** Teams already on PostgreSQL, apps needing vectors + relational data together
- **Tradeoff:** Single-node limitations beyond 100M vectors

---

## Quick Decision Matrix

| Database | Sweet Spot | Latency | Monthly Cost (1M vectors) | Pick When... |
|----------|-----------|---------|--------------------------|--------------|
| **Pinecone** | 10M-1B+ | 7ms p99 | ~$3,500+ | Zero ops, enterprise budget |
| **Milvus** | 1B+ | <10ms | Infra only | Billion-scale, have DevOps |
| **Weaviate** | <50M | ~50ms | $25-500 | Hybrid search is critical |
| **Qdrant** | <50M | 1ms p99 | Free-$25 | Budget-conscious, rich filtering |
| **pgvector** | <100M | ~12ms | Infra only | Already on PostgreSQL |
| **ChromaDB** | <10M | Variable | Free | Prototyping, MVPs |
| **FAISS** | 1B+ (custom) | Sub-ms | Free | Custom pipelines, GPU, research |

---

## Practical Advice

> Start with **pgvector** on PostgreSQL. Move to a dedicated vector DB only when you can name the specific bottleneck.

For most teams:
- **Prototyping:** ChromaDB (pip install, zero config)
- **Production < 100M vectors:** pgvector or Qdrant
- **Production with hybrid search:** Weaviate
- **Enterprise at scale:** Pinecone (managed) or Milvus (self-hosted)
- **Custom/research:** FAISS

---

*Sources: Firecrawl, DataCamp, Latenode, DBA Dataverse, Digital One Agency, Markaicode*
