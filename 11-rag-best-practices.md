# RAG Best Practices & Production Considerations

What separates a prototype from a production RAG system.

---

## Architecture

### Dual Pipeline Design
Separate your **offline ingestion pipeline** (document processing, chunking, embedding, indexing) from your **online query pipeline** (query embedding, retrieval, reranking, generation). POCs that conflate these hit resource contention under load.

### The Weakest Link Principle
> "Overall pipeline quality is bounded by the weakest link — a high-quality LLM cannot compensate for a retriever that consistently surfaces irrelevant documents."

Invest in retrieval quality before upgrading your LLM.

---

## Chunking Best Practices

| Practice | Details |
|----------|---------|
| **Start with recursive character splitting** | LangChain's `RecursiveCharacterTextSplitter` is the standard baseline |
| **Use parent-child chunking** | Small chunks (128-256 tokens) for retrieval, larger parents (512-1024) for generation |
| **Add contextual retrieval** | Prepend LLM-generated context to each chunk before embedding |
| **Enrich with metadata** | Title, summary, keywords, dates, section headers |
| **Size by query type** | 256-512 tokens for factoid queries, 1024+ for analytical |
| **Overlap is not always needed** | Test whether overlap helps — a 2026 study found no measurable benefit with SPLADE |

---

## Retrieval Best Practices

| Practice | Details |
|----------|---------|
| **Use hybrid search** | BM25 + dense vectors with RRF fusion — single highest-impact upgrade |
| **Add reranking** | Cross-encoder on top-50 candidates, return top-5. 12-18% nDCG improvement |
| **Same embedding model everywhere** | Indexing and querying MUST use the same model |
| **Query transformation** | HyDE for short queries, multi-query for ambiguous ones |
| **Metadata filtering** | Combine vector search with structured metadata filters |

---

## Generation Best Practices

| Practice | Details |
|----------|---------|
| **Low temperature** | 0.0-0.3 for factual RAG |
| **Explicit grounding instructions** | "Answer based ONLY on the provided context" |
| **Citation instructions** | Ask the model to cite which chunks it used |
| **Place best context first** | LLMs attend more to beginning/end of context ("lost in the middle" effect) |
| **Limit context** | Don't stuff the entire context window — quality drops with too many chunks |

---

## Production Optimization

### Latency

| Technique | Impact |
|-----------|--------|
| **Semantic caching** | Cache responses for similar queries. Up to 68% cost reduction, 65x faster on cache hit |
| **Embedding pre-computation** | Pre-embed all documents offline, never at query time |
| **Prompt caching** | Reuse system prompts/context. Up to 85% latency reduction |
| **Async batched inference** | Combine multiple queries into single LLM requests |
| **Dimension reduction** | Use Matryoshka embeddings (adjustable dimensions) for faster search |

### Cost Management

- **LLM inference = ~60% of costs**, vector DB ops = ~25%, compute = ~15%
- Semantic caching is the single biggest cost lever
- Batch processing: 50% cheaper than on-demand
- Model routing: cheaper models for simple queries, expensive for complex
- Prompt compression: reduce token count before sending to LLM

### Caching (Three Layers)

1. **Embedding cache** — Cache query embeddings for frequently seen queries
2. **Retrieval cache** — Store vector search results for common queries
3. **Semantic response cache** — Full response caching keyed by query similarity (threshold: 0.85-0.95)

Cache invalidation: TTL-based (hours to days) + explicit invalidation on document updates.

---

## Data Freshness

| Strategy | Staleness | Complexity |
|----------|-----------|-----------|
| **Batch re-indexing** | ~24 hours | Low |
| **CDC (Change Data Capture)** | Sub-minute | 3x higher |
| **Hybrid** | Batch for historical, streaming for real-time | Medium-High |

Track **orphaned vectors** from deleted documents — they must be explicitly cleaned.

---

## Security Considerations

### Prompt Injection
RAG systems are particularly vulnerable because retrieved documents are treated as trusted context. The PoisonedRAG attack showed inserting just 5 malicious documents into a corpus of millions caused 90% attack success rate.

**Defenses:**
- Treat all retrieved content as untrusted input
- Use structured prompting to delineate retrieved text from instructions
- Deploy input validation to detect injection attempts

### Access Control
Documents lose their permission settings when converted to vectors. A junior employee could theoretically retrieve a CEO's performance review.

**Best Practice:** Enforce authorization **before** data enters the model context (at the retrieval step):
1. Pre-filter on tenant ID and user/group metadata
2. Retrieve 3-5x more chunks than needed
3. Post-filter through a fine-grained authorization service
4. Fall back to live source-system permission checks

### Data Leakage
Vector embeddings are **reversible** — attackers can reconstruct original text from embeddings. Encrypt your vector database.

### PII Handling
- Mask PII before ingestion using context-preserving tokenization
- Auto-classify documents as Public/Confidential/Restricted before processing
- Redact PII from audit logs too

---

## Five Common RAG Problems and Fixes (IBM)

| Problem | Fix |
|---------|-----|
| **Aggregation limitations** | SQL RAG — combine RAG with SQL databases |
| **Complex relationships** | GraphRAG — use knowledge graphs |
| **Inaccurate chunking** | Agentic chunking — dynamic sizing with overlap |
| **Mixed data types** | Agentic RAG — integrate SQL + vector databases |
| **Data leakage / access control** | Governed data lakehouses — preserve ACLs during ingestion |

---

## Monitoring & Evaluation

Track these continuously in production:

| Metric | Target |
|--------|--------|
| Retrieval precision | 85-95% |
| Faithfulness score | 85-95% |
| Hallucination rate | <5% |
| End-to-end latency | 2-5 seconds |
| Cost per query | $0.01-$0.05 |
| Cache hit rate | Track trend upward |

Use **RAGAS** for automated evaluation, **shadow deployments** for safe rollouts, and **component-level testing** to isolate regressions.

---

## Microsoft's Phased Design Approach

1. **Preparation** — Define domain, gather test queries
2. **Chunking** — Choose strategy based on document structure
3. **Chunk enrichment** — Clean and add metadata
4. **Embedding** — Choose and evaluate embedding model
5. **Information retrieval** — Configure hybrid search, evaluate retrieval
6. **Evaluation** — Measure groundedness, completeness, relevancy

---

## Agentic RAG Guardrails (Microsoft)

- Set iteration limits (5-10 tool calls per request typical)
- Monitor token consumption and set budget thresholds
- Use agent instructions to guide stopping behavior
- Standard RAG: ~2-3 seconds. Agentic RAG: ~8-15 seconds (plan accordingly)

---

*Sources: IBM RAG Cookbook, Microsoft Architecture Center, AWS, Redis, Kiteworks, OWASP*
