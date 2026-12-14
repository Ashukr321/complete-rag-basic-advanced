# RAG Best Practices और Production से जुड़ी बातें

एक prototype और production RAG system में क्या फ़र्क होता है।

---

## Architecture

### Dual Pipeline Design
अपनी **offline ingestion pipeline** (document processing, chunking, embedding, indexing) को अपनी **online query pipeline** (query embedding, retrieval, reranking, generation) से अलग रखें। जो POCs इन दोनों को मिला देते हैं, वे load पड़ने पर resource contention में फँस जाते हैं।

### सबसे कमज़ोर कड़ी का सिद्धांत
> "पूरी pipeline की quality उसकी सबसे कमज़ोर कड़ी से तय होती है — एक high-quality LLM भी ऐसे retriever की भरपाई नहीं कर सकता जो लगातार irrelevant documents लाता है।"

अपना LLM upgrade करने से पहले retrieval quality में निवेश करें।

---

## Chunking की Best Practices

| Practice | Details |
|----------|---------|
| **Recursive character splitting से शुरू करें** | LangChain का `RecursiveCharacterTextSplitter` standard baseline है |
| **Parent-child chunking इस्तेमाल करें** | Retrieval के लिए छोटे chunks (128-256 tokens), generation के लिए बड़े parents (512-1024) |
| **Contextual retrieval जोड़ें** | Embedding से पहले हर chunk की शुरुआत में LLM-generated context जोड़ें |
| **Metadata से enrich करें** | Title, summary, keywords, dates, section headers |
| **Query type के हिसाब से size रखें** | Factoid queries के लिए 256-512 tokens, analytical के लिए 1024+ |
| **Overlap हमेशा ज़रूरी नहीं** | Test करें कि overlap से फ़ायदा होता है या नहीं — 2026 की एक study में SPLADE के साथ कोई measurable फ़ायदा नहीं मिला |

---

## Retrieval की Best Practices

| Practice | Details |
|----------|---------|
| **Hybrid search इस्तेमाल करें** | RRF fusion के साथ BM25 + dense vectors — सबसे ज़्यादा असर वाला अकेला upgrade |
| **Reranking जोड़ें** | Top-50 candidates पर cross-encoder, top-5 return करें। nDCG में 12-18% सुधार |
| **हर जगह एक ही embedding model** | Indexing और querying में एक ही model इस्तेमाल होना ज़रूरी है |
| **Query transformation** | छोटी queries के लिए HyDE, ambiguous queries के लिए multi-query |
| **Metadata filtering** | Vector search को structured metadata filters के साथ मिलाएँ |

---

## Generation की Best Practices

| Practice | Details |
|----------|---------|
| **कम temperature** | Factual RAG के लिए 0.0-0.3 |
| **साफ़ grounding instructions** | "सिर्फ़ दिए गए context के आधार पर जवाब दो" |
| **Citation instructions** | Model से कहें कि वह बताए उसने कौन-से chunks इस्तेमाल किए |
| **सबसे अच्छा context पहले रखें** | LLMs context की शुरुआत/आखिर पर ज़्यादा ध्यान देते हैं ("lost in the middle" effect) |
| **Context सीमित रखें** | पूरी context window न भरें — बहुत ज़्यादा chunks से quality गिरती है |

---

## Production Optimization

### Latency

| Technique | असर |
|-----------|--------|
| **Semantic caching** | मिलती-जुलती queries के responses cache करें। Cost में 68% तक कमी, cache hit पर 65x तेज़ |
| **Embedding pre-computation** | सभी documents का embedding पहले से offline बनाएँ, query के समय कभी नहीं |
| **Prompt caching** | System prompts/context दोबारा इस्तेमाल करें। Latency में 85% तक कमी |
| **Async batched inference** | कई queries को एक ही LLM request में जोड़ें |
| **Dimension reduction** | तेज़ search के लिए Matryoshka embeddings (adjustable dimensions) इस्तेमाल करें |

### Cost Management

- **LLM inference = ~60% खर्च**, vector DB ops = ~25%, compute = ~15%
- Semantic caching cost घटाने का सबसे बड़ा अकेला ज़रिया है
- Batch processing: on-demand से 50% सस्ता
- Model routing: simple queries के लिए सस्ते models, complex के लिए महँगे
- Prompt compression: LLM को भेजने से पहले token count कम करें

### Caching (तीन Layers)

1. **Embedding cache** — बार-बार आने वाली queries के query embeddings cache करें
2. **Retrieval cache** — आम queries के vector search results store करें
3. **Semantic response cache** — Query similarity के आधार पर पूरा response cache करें (threshold: 0.85-0.95)

Cache invalidation: TTL-based (कुछ घंटों से कुछ दिनों तक) + document update होने पर explicit invalidation।

---

## Data Freshness

| Strategy | Staleness | Complexity |
|----------|-----------|-----------|
| **Batch re-indexing** | ~24 घंटे | कम |
| **CDC (Change Data Capture)** | एक मिनट से कम | 3x ज़्यादा |
| **Hybrid** | पुराने data के लिए batch, real-time के लिए streaming | Medium-High |

Delete हुए documents के **orphaned vectors** को track करें — इन्हें explicitly साफ़ करना पड़ता है।

---

## Security से जुड़ी बातें

### Prompt Injection
RAG systems खास तौर पर vulnerable होते हैं, क्योंकि retrieved documents को trusted context माना जाता है। PoisonedRAG attack ने दिखाया कि लाखों documents वाले corpus में सिर्फ़ 5 malicious documents डालने से 90% attack success rate मिला।

**बचाव:**
- सारे retrieved content को untrusted input मानें
- Retrieved text को instructions से अलग दिखाने के लिए structured prompting इस्तेमाल करें
- Injection की कोशिशें पकड़ने के लिए input validation लगाएँ

### Access Control
Vectors में बदलने पर documents अपनी permission settings खो देते हैं। सैद्धांतिक रूप से एक junior employee CEO का performance review retrieve कर सकता है।

**Best Practice:** Data के model context में पहुँचने से **पहले** (retrieval step पर) authorization लागू करें:
1. Tenant ID और user/group metadata पर pre-filter करें
2. ज़रूरत से 3-5x ज़्यादा chunks retrieve करें
3. एक fine-grained authorization service से post-filter करें
4. Live source-system permission checks पर fall back करें

### Data Leakage
Vector embeddings **reversible** होते हैं — attackers embeddings से original text फिर से बना सकते हैं। अपना vector database encrypt करें।

### PII Handling
- Context-preserving tokenization से ingestion से पहले PII mask करें
- Processing से पहले documents को Public/Confidential/Restricted में auto-classify करें
- Audit logs से भी PII redact करें

---

## RAG की पाँच आम समस्याएँ और उनके Fix (IBM)

| समस्या | Fix |
|---------|-----|
| **Aggregation की सीमाएँ** | SQL RAG — RAG को SQL databases के साथ जोड़ें |
| **Complex relationships** | GraphRAG — knowledge graphs इस्तेमाल करें |
| **गलत chunking** | Agentic chunking — overlap के साथ dynamic sizing |
| **Mixed data types** | Agentic RAG — SQL + vector databases को integrate करें |
| **Data leakage / access control** | Governed data lakehouses — ingestion के दौरान ACLs बनाए रखें |

---

## Monitoring & Evaluation

Production में इन्हें लगातार track करें:

| Metric | Target |
|--------|--------|
| Retrieval precision | 85-95% |
| Faithfulness score | 85-95% |
| Hallucination rate | <5% |
| End-to-end latency | 2-5 seconds |
| Cost per query | $0.01-$0.05 |
| Cache hit rate | Trend ऊपर जाता दिखे |

Automated evaluation के लिए **RAGAS**, सुरक्षित rollouts के लिए **shadow deployments**, और regressions को अलग से पकड़ने के लिए **component-level testing** इस्तेमाल करें।

---

## Microsoft का Phased Design Approach

1. **Preparation** — Domain तय करें, test queries इकट्ठा करें
2. **Chunking** — Document structure के आधार पर strategy चुनें
3. **Chunk enrichment** — Clean करें और metadata जोड़ें
4. **Embedding** — Embedding model चुनें और evaluate करें
5. **Information retrieval** — Hybrid search configure करें, retrieval evaluate करें
6. **Evaluation** — Groundedness, completeness, relevancy मापें

---

## Agentic RAG Guardrails (Microsoft)

- Iteration limits सेट करें (आम तौर पर हर request पर 5-10 tool calls)
- Token consumption monitor करें और budget thresholds सेट करें
- Stopping behavior को guide करने के लिए agent instructions इस्तेमाल करें
- Standard RAG: ~2-3 seconds। Agentic RAG: ~8-15 seconds (उसी हिसाब से plan करें)

---

*स्रोत: IBM RAG Cookbook, Microsoft Architecture Center, AWS, Redis, Kiteworks, OWASP*
