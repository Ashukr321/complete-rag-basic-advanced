# RAG Best Practices & Production Considerations

Ek prototype aur ek production RAG system mein kya fark hota hai.

---

## Architecture

### Dual Pipeline Design
Apne **offline ingestion pipeline** (document processing, chunking, embedding, indexing) ko apne **online query pipeline** (query embedding, retrieval, reranking, generation) se alag rakho. Jo POCs in dono ko mix kar dete hain, unhe load ke time resource contention face karna padta hai.

### The Weakest Link Principle
> "Poore pipeline ki quality sabse weak link se bound hoti hai — ek high-quality LLM bhi us retriever ki kami pura nahi kar sakta jo baar-baar irrelevant documents laata hai."

Apna LLM upgrade karne se pehle retrieval quality mein invest karo.

---

## Chunking Best Practices

| Practice | Details |
|----------|---------|
| **Recursive character splitting se shuru karo** | LangChain ka `RecursiveCharacterTextSplitter` standard baseline hai |
| **Parent-child chunking use karo** | Retrieval ke liye chhote chunks (128-256 tokens), generation ke liye bade parents (512-1024) |
| **Contextual retrieval add karo** | Embedding se pehle har chunk ke shuru mein LLM-generated context jodo |
| **Metadata se enrich karo** | Title, summary, keywords, dates, section headers |
| **Query type ke hisaab se size rakho** | Factoid queries ke liye 256-512 tokens, analytical ke liye 1024+ |
| **Overlap hamesha zaruri nahi** | Test karo ki overlap help karta hai ya nahi — 2026 ki ek study mein SPLADE ke saath koi measurable benefit nahi mila |

---

## Retrieval Best Practices

| Practice | Details |
|----------|---------|
| **Hybrid search use karo** | RRF fusion ke saath BM25 + dense vectors — sabse zyada impact wala single upgrade |
| **Reranking add karo** | Top-50 candidates par cross-encoder, top-5 return karo. 12-18% nDCG improvement |
| **Har jagah same embedding model** | Indexing aur querying mein same model use karna MUST hai |
| **Query transformation** | Chhoti queries ke liye HyDE, ambiguous queries ke liye multi-query |
| **Metadata filtering** | Vector search ko structured metadata filters ke saath combine karo |

---

## Generation Best Practices

| Practice | Details |
|----------|---------|
| **Low temperature** | Factual RAG ke liye 0.0-0.3 |
| **Explicit grounding instructions** | "Answer based ONLY on the provided context" |
| **Citation instructions** | Model se kaho ki woh cite kare ki usne kaunse chunks use kiye |
| **Best context pehle rakho** | LLMs context ke shuru/end par zyada dhyan dete hain ("lost in the middle" effect) |
| **Context limit karo** | Poori context window mat bharo — bahut zyada chunks se quality girti hai |

---

## Production Optimization

### Latency

| Technique | Impact |
|-----------|--------|
| **Semantic caching** | Similar queries ke responses cache karo. 68% tak cost reduction, cache hit par 65x faster |
| **Embedding pre-computation** | Saare documents ko offline pre-embed karo, query time par kabhi nahi |
| **Prompt caching** | System prompts/context reuse karo. 85% tak latency reduction |
| **Async batched inference** | Multiple queries ko single LLM requests mein combine karo |
| **Dimension reduction** | Faster search ke liye Matryoshka embeddings (adjustable dimensions) use karo |

### Cost Management

- **LLM inference = ~60% costs**, vector DB ops = ~25%, compute = ~15%
- Semantic caching sabse bada single cost lever hai
- Batch processing: on-demand se 50% sasta
- Model routing: simple queries ke liye saste models, complex ke liye mehenge
- Prompt compression: LLM ko bhejne se pehle token count kam karo

### Caching (Teen Layers)

1. **Embedding cache** — Baar-baar aane wali queries ke query embeddings cache karo
2. **Retrieval cache** — Common queries ke vector search results store karo
3. **Semantic response cache** — Query similarity ke basis par keyed full response caching (threshold: 0.85-0.95)

Cache invalidation: TTL-based (ghante se din) + document updates par explicit invalidation.

---

## Data Freshness

| Strategy | Staleness | Complexity |
|----------|-----------|-----------|
| **Batch re-indexing** | ~24 ghante | Low |
| **CDC (Change Data Capture)** | Ek minute se kam | 3x zyada |
| **Hybrid** | Historical ke liye batch, real-time ke liye streaming | Medium-High |

Deleted documents se bache **orphaned vectors** ko track karo — inhe explicitly clean karna padta hai.

---

## Security Considerations

### Prompt Injection
RAG systems khaas taur par vulnerable hote hain kyunki retrieved documents ko trusted context maana jaata hai. PoisonedRAG attack ne dikhaya ki millions ke corpus mein sirf 5 malicious documents daalne se 90% attack success rate mila.

**Defenses:**
- Saare retrieved content ko untrusted input maano
- Retrieved text ko instructions se alag dikhane ke liye structured prompting use karo
- Injection attempts detect karne ke liye input validation deploy karo

### Access Control
Vectors mein convert hone par documents apni permission settings kho dete hain. Theoretically ek junior employee CEO ka performance review retrieve kar sakta hai.

**Best Practice:** Data ke model context mein enter hone se **pehle** (retrieval step par) authorization enforce karo:
1. Tenant ID aur user/group metadata par pre-filter karo
2. Zarurat se 3-5x zyada chunks retrieve karo
3. Ek fine-grained authorization service se post-filter karo
4. Live source-system permission checks par fall back karo

### Data Leakage
Vector embeddings **reversible** hote hain — attackers embeddings se original text reconstruct kar sakte hain. Apne vector database ko encrypt karo.

### PII Handling
- Ingestion se pehle context-preserving tokenization se PII mask karo
- Processing se pehle documents ko Public/Confidential/Restricted mein auto-classify karo
- Audit logs se bhi PII redact karo

---

## Paanch Common RAG Problems aur Unke Fixes (IBM)

| Problem | Fix |
|---------|-----|
| **Aggregation limitations** | SQL RAG — RAG ko SQL databases ke saath combine karo |
| **Complex relationships** | GraphRAG — knowledge graphs use karo |
| **Inaccurate chunking** | Agentic chunking — overlap ke saath dynamic sizing |
| **Mixed data types** | Agentic RAG — SQL + vector databases integrate karo |
| **Data leakage / access control** | Governed data lakehouses — ingestion ke dauran ACLs preserve karo |

---

## Monitoring & Evaluation

Production mein inhe continuously track karo:

| Metric | Target |
|--------|--------|
| Retrieval precision | 85-95% |
| Faithfulness score | 85-95% |
| Hallucination rate | <5% |
| End-to-end latency | 2-5 seconds |
| Cost per query | $0.01-$0.05 |
| Cache hit rate | Upar jaata trend track karo |

Automated evaluation ke liye **RAGAS**, safe rollouts ke liye **shadow deployments**, aur regressions isolate karne ke liye **component-level testing** use karo.

---

## Microsoft Ka Phased Design Approach

1. **Preparation** — Domain define karo, test queries ikattha karo
2. **Chunking** — Document structure ke basis par strategy choose karo
3. **Chunk enrichment** — Clean karo aur metadata add karo
4. **Embedding** — Embedding model choose aur evaluate karo
5. **Information retrieval** — Hybrid search configure karo, retrieval evaluate karo
6. **Evaluation** — Groundedness, completeness, relevancy measure karo

---

## Agentic RAG Guardrails (Microsoft)

- Iteration limits set karo (typically har request par 5-10 tool calls)
- Token consumption monitor karo aur budget thresholds set karo
- Stopping behavior guide karne ke liye agent instructions use karo
- Standard RAG: ~2-3 seconds. Agentic RAG: ~8-15 seconds (uske hisaab se plan karo)

---

*Sources: IBM RAG Cookbook, Microsoft Architecture Center, AWS, Redis, Kiteworks, OWASP*
