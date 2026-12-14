# RAG के लिए Vector Databases

Vector databases high-dimensional embeddings को store और search करते हैं — ये RAG retrieval की रीढ़ हैं।

---

## Vector Search कैसे काम करती है

1. Indexing time पर text chunks को vectors (embeddings) में बदला जाता है
2. Query time पर user query को vector में बदला जाता है
3. Database, query vector और सभी stored vectors के बीच similarity compute करता है
4. Top-K सबसे मिलते-जुलते results लौटाता है

### Distance Metrics

| Metric | किसके लिए सबसे अच्छा | Notes |
|--------|----------|-------|
| **Cosine Similarity** | Text embeddings | RAG के लिए सबसे आम |
| **Dot Product** | Normalized vectors | सबसे तेज़ computation |
| **L2 (Euclidean)** | Spatial data | सीधी रेखा की दूरी |

### Index Algorithms

| Algorithm | Speed | Accuracy | Memory | Notes |
|-----------|-------|----------|--------|-------|
| **Flat** | धीमा | 100% (exact) | ज़्यादा | Brute force, सिर्फ़ छोटे datasets के लिए |
| **HNSW** | तेज़ | ~95-99% | मध्यम-ज़्यादा | Production में सबसे ज़्यादा इस्तेमाल होता है |
| **IVF** | तेज़ | ~95-98% | मध्यम | Clusters, बड़े datasets के लिए अच्छा |
| **PQ** | सबसे तेज़ | बदलती रहती है | कम | Compressed vectors, 30x memory की बचत |

---

## Databases की तुलना

### Pinecone (Managed SaaS)

- **प्रकार:** पूरी तरह managed, serverless, cloud-native
- **Scale:** अरबों vectors तक auto-scale करता है
- **Performance:** 7ms p99 latency, अरबों vectors पर भी 100ms से कम
- **Features:** Native hybrid search, built-in embeddings और reranking, 100K namespaces
- **Pricing:** $0.33/GB storage + operation costs। 1M vectors पर ~$3,500+/month
- **किसके लिए सबसे अच्छा:** Zero-ops production, reliability को प्राथमिकता देने वाली enterprise teams
- **Tradeoff:** Vendor lock-in, scale पर महँगा, self-hosted विकल्प नहीं

### Weaviate (Open-source + Managed)

- **प्रकार:** Open-source (BSL license), optional managed cloud
- **Scale:** ~50M vectors तक कुशल
- **Performance:** 100ms से कम, 768-dim embeddings पर ~50ms
- **Features:** Best-in-class hybrid search (BM25 + vector + metadata), modular vectorizers, GraphQL API, multi-tenancy
- **Pricing:** Self-hosted मुफ़्त। Cloud $25/month से शुरू
- **किसके लिए सबसे अच्छा:** Hybrid search applications, ऐसी teams जो managed विकल्प के साथ OSS चाहती हैं
- **Tradeoff:** 50M vectors से ऊपर ज़्यादा memory

### Qdrant (Open-source + Managed)

- **प्रकार:** Rust-based, managed cloud के साथ open-source
- **Scale:** 50M vectors से कम पर मज़बूत
- **Performance:** छोटे datasets पर 1ms p99, 1M vectors पर 626 QPS
- **Features:** Rich JSON payload filtering, native sparse vectors (SPLADE), ColBERT reranking, MMR diversity
- **Pricing:** 1GB हमेशा के लिए मुफ़्त। Paid $25/month से शुरू
- **किसके लिए सबसे अच्छा:** Budget का ध्यान रखने वाली teams, complex filtering, edge deployments
- **Tradeoff:** 50M vectors से ऊपर performance गिरती है

### Milvus (Open-source Distributed)

- **प्रकार:** Cloud-native distributed system (Go/C++), Kubernetes-native। Zilliz Cloud के ज़रिए managed
- **Scale:** Production में अरबों vectors पर साबित
- **Performance:** <10ms latency, अरबों पर <30ms p95
- **Features:** Streaming indexing (rebuild के लिए रुकावट नहीं), configurable HNSW, multi-tenancy, GPU support
- **Pricing:** Self-hosted मुफ़्त (Apache 2.0)। Zilliz Cloud $99/month से शुरू
- **किसके लिए सबसे अच्छा:** Engineering क्षमता वाले billion-scale deployments
- **Tradeoff:** काफ़ी operational complexity, Kubernetes ज़रूरी

### ChromaDB (Embedded)

- **प्रकार:** Embedded, in-process database (Apache 2.0)। हाल ही में Rust में दोबारा लिखा गया
- **Scale:** व्यावहारिक सीमा ~10M vectors
- **Performance:** Prototypes के लिए पर्याप्त, scale के लिए optimized नहीं
- **Features:** NumPy जैसी Python API, zero config, built-in metadata filtering, collection forking
- **Pricing:** मुफ़्त
- **किसके लिए सबसे अच्छा:** Rapid prototyping, MVPs, सीखना, local development
- **Tradeoff:** Scale पर production-grade नहीं

### FAISS (Meta की Library)

- **प्रकार:** Similarity search library — database नहीं है। कोई persistence, APIs या management नहीं
- **Scale:** अरबों पर साबित (Meta production में इस्तेमाल)
- **Performance:** GPU acceleration के साथ 1ms से कम
- **Features:** कई index strategies (Flat, IVF, HNSW, PQ), GPU acceleration, Product Quantization compression
- **Pricing:** मुफ़्त (MIT license)
- **किसके लिए सबसे अच्छा:** Custom billion-scale implementations, GPU research, batch processing
- **Tradeoff:** Persistence, APIs, sharding ख़ुद बनाने पड़ते हैं। Index loading arbitrary code execute कर सकती है (security risk)

### pgvector (PostgreSQL Extension)

- **प्रकार:** PostgreSQL extension जो vector columns और similarity search जोड़ता है
- **Scale:** 50-100M vectors से कम पर प्रतिस्पर्धी
- **Performance:** HNSW index के साथ 12ms (sequential scan से 192x तेज़), 95% recall
- **Features:** Relational data के साथ vectors, HNSW indexing, 3 distance metrics, पूरा SQL, ACID transactions
- **Pricing:** मुफ़्त extension (सिर्फ़ आपके PostgreSQL infrastructure की लागत)
- **किसके लिए सबसे अच्छा:** जो teams पहले से PostgreSQL पर हैं, ऐसे apps जिन्हें vectors + relational data साथ चाहिए
- **Tradeoff:** 100M vectors से ऊपर single-node की सीमाएँ

---

## Quick Decision Matrix

| Database | Sweet Spot | Latency | मासिक लागत (1M vectors) | कब चुनें... |
|----------|-----------|---------|--------------------------|--------------|
| **Pinecone** | 10M-1B+ | 7ms p99 | ~$3,500+ | Zero ops, enterprise budget |
| **Milvus** | 1B+ | <10ms | सिर्फ़ Infra | Billion-scale, DevOps टीम मौजूद हो |
| **Weaviate** | <50M | ~50ms | $25-500 | Hybrid search बेहद ज़रूरी हो |
| **Qdrant** | <50M | 1ms p99 | Free-$25 | Budget का ध्यान, rich filtering |
| **pgvector** | <100M | ~12ms | सिर्फ़ Infra | पहले से PostgreSQL पर हों |
| **ChromaDB** | <10M | बदलती रहती है | मुफ़्त | Prototyping, MVPs |
| **FAISS** | 1B+ (custom) | 1ms से कम | मुफ़्त | Custom pipelines, GPU, research |

---

## व्यावहारिक सलाह

> PostgreSQL पर **pgvector** से शुरू करें। Dedicated vector DB पर तभी जाएँ जब आप किसी specific bottleneck का नाम बता सकें।

ज़्यादातर teams के लिए:
- **Prototyping:** ChromaDB (pip install, zero config)
- **Production < 100M vectors:** pgvector या Qdrant
- **Hybrid search के साथ Production:** Weaviate
- **Scale पर Enterprise:** Pinecone (managed) या Milvus (self-hosted)
- **Custom/research:** FAISS

---

*स्रोत: Firecrawl, DataCamp, Latenode, DBA Dataverse, Digital One Agency, Markaicode*
