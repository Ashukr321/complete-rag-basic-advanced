# Advanced RAG Techniques

Techniques that go beyond basic retrieve-and-generate to improve accuracy, reduce hallucination, and handle complex queries.

---

## 1. HyDE (Hypothetical Document Embeddings)

**Problem:** Short user queries produce poor embeddings for retrieval — they lack the vocabulary and context of the documents they're searching for.

**How it works:**
1. LLM generates a hypothetical answer to the query
2. The hypothetical answer is embedded (not the original query)
3. This embedding searches the vector database
4. Real documents matching the hypothetical are retrieved

```mermaid
flowchart TD
    a1["User: #quot;What causes hallucination in LLMs?#quot;"] --> a2["LLM generates hypothetical answer"]
    a2 --> a3["#quot;Hallucination in LLMs occurs when the model generates<br/>plausible but factually incorrect information...#quot;"]
    a3 --> a4["Embed this hypothetical answer"]
    a4 --> a5["Search vector DB with this embedding"]
    a5 --> a6["Retrieve real matching documents"]
```

**Performance:** nDCG@10 of 61.3 vs 44.5 baseline (DL-19). Up to 42% precision improvement.

**Tradeoff:** Adds one LLM call per query (~25-60% latency increase). Can bias results if the hypothetical is inaccurate.

**Best for:** Short or underspecified queries against technical corpora.

---

## 2. RAPTOR (Recursive Abstractive Processing for Tree-Organized Retrieval)

**Problem:** Standard flat retrieval misses high-level themes that span multiple chunks.

**How it works:**
1. Embed all text chunks
2. Cluster similar chunks together
3. Summarize each cluster into a higher-level node
4. Repeat: cluster summaries → summarize → create tree levels
5. At query time, retrieve from multiple tree levels simultaneously

```mermaid
flowchart TD
    l3["Level 3: Full Document Summary"] --> l2a["Level 2: Section Summary A"]
    l3 --> l2b["Level 2: Section Summary B"]
    l2a --> c1["Level 1: Chunk 1"]
    l2a --> c2["Level 1: Chunk 2"]
    l2b --> c3["Level 1: Chunk 3"]
    l2b --> c4["Level 1: Chunk 4"]
```

**Performance:** +20% absolute accuracy on QuALITY benchmark with GPT-4.

**Best for:** Long documents requiring cross-section reasoning.

---

## 3. Self-RAG (ICLR 2024 Oral — Top 1%)

**Problem:** Standard RAG always retrieves, even when unnecessary, and cannot self-verify its outputs.

**How it works:** Fine-tunes the LLM to emit **reflection tokens** at generation time:

| Token | Question It Asks |
|-------|-----------------|
| **IsREL** | Is retrieval needed for this query? |
| **IsSUP** | Is the generated output supported by retrieved passages? |
| **IsUSE** | Is the output actually useful to the user? |

The model decides on-demand whether to retrieve, and catches unsupported claims before outputting them.

**Performance:** Significantly outperforms standard RAG and Llama2 on open-domain QA.

**Best for:** Applications requiring high factual accuracy with self-verification.

---

## 4. CRAG (Corrective Retrieval Augmented Generation)

**Problem:** Retrieved documents may be irrelevant or misleading, leading to hallucinated answers.

**How it works:**
1. Retrieve documents normally
2. A lightweight **evaluator** grades each document's relevance
3. If confidence is high → proceed with generation
4. If confidence is low → fall back to **web search** for better context
5. Decomposes documents into "knowledge strips" for fine-grained relevance scoring

```
Retrieved Docs → Evaluator → [Confident] → Generate
                           → [Not Confident] → Web Search → Generate
```

**Performance:** Significant improvement across 4 datasets (short- and long-form).

**Best for:** High-stakes domains (legal, medical, compliance) where wrong answers have consequences.

---

## 5. GraphRAG (Microsoft)

**Problem:** Standard vector search misses relationships between entities and cannot answer holistic questions like "What are the top themes across all documents?"

**How it works:**
1. LLM extracts entities and relationships from documents
2. Builds a knowledge graph (nodes = entities, edges = relationships)
3. Applies **Leiden algorithm** for community detection
4. Generates hierarchical summaries for each community
5. Two query modes:
   - **Local Search:** Entity-focused, follows graph edges
   - **Global Search:** Uses community summaries via map-reduce for whole-dataset questions

**Performance:** 26-97% fewer tokens than alternatives on global queries. Outperforms naive RAG on comprehensiveness (~70-80% win rate).

**Stars:** 20K+ GitHub since July 2024.

**Best for:** Data with complex relationships, multi-document reasoning, holistic queries.

---

## 6. Contextual Retrieval (Anthropic, 2024)

**Problem:** Chunks lose context when separated from their parent document.

**How it works:** Before embedding, an LLM prepends a 1-2 sentence context summary to each chunk explaining where it fits in the document.

**Before:**
```
"The company reported $5.2B in revenue..."
```

**After:**
```
"[From Acme Corp's 2024 Q3 earnings report, Revenue section]
The company reported $5.2B in revenue..."
```

**Performance:** 67% fewer retrieval failures when combined with reranking (5.7% → 1.9%).

**Cost:** Prompt caching reduces indexing cost ~80%.

---

## 7. RAG Fusion (Multi-Query)

**Problem:** A single query may miss relevant documents due to vocabulary mismatch.

**How it works:**
1. LLM generates multiple reformulations of the original query
2. Each variant runs its own retrieval
3. Results are merged via **Reciprocal Rank Fusion (RRF)**

```mermaid
flowchart TD
    q0["Original: #quot;How does RAG reduce hallucination?#quot;"]
    q0 --> q1["#quot;What techniques does RAG use to ground LLM responses?#quot;"]
    q0 --> q2["#quot;How does retrieval augmentation prevent AI making things up?#quot;"]
    q0 --> q3["#quot;RAG methods for improving factual accuracy#quot;"]
    q1 & q2 & q3 -->|Each| r1["Retrieve"]
    r1 --> r2["Merge via RRF"] --> r3["Top-K results"]
```

**Best for:** Ambiguous or broad queries where missing documents is unacceptable.

---

## 8. Adaptive RAG (NAACL 2024)

**Problem:** Not all queries need the same retrieval depth.

**How it works:** A small classifier routes queries to the appropriate pipeline:

| Query Complexity | Pipeline |
|-----------------|----------|
| Simple (factual, well-known) | Direct LLM answer, no retrieval |
| Moderate | Single-step retrieval |
| Complex (multi-hop, analytical) | Multi-step iterative retrieval |

**Best for:** Mixed-complexity workloads where you want to balance cost and accuracy.

---

## 9. Sentence Window / Parent-Child Chunking

**Problem:** Small chunks are precise for retrieval but lack context for generation.

**How it works:**
- **Index** small chunks (128-256 tokens) for precise retrieval
- **Return** the larger parent chunk (512-1024 tokens) as context to the LLM

This is the **de facto production pattern** in 2025-2026.

**Performance:** Ranked #1 for retrieval precision in the ARAGOG evaluation.

---

## 10. Hybrid Search + Reranking

**Problem:** Vector-only search misses exact keywords; keyword-only search misses semantics.

**How it works:**
1. Run BM25 (keyword) and dense vector search in parallel
2. Merge with Reciprocal Rank Fusion (RRF)
3. Cross-encoder reranker rescores top-50 candidates
4. Top 5-10 passed to LLM

**Performance:** Hybrid + Cohere Rerank = 39% improvement over dense-only on financial docs.

> "If your RAG system uses pure vector search, adding BM25 is the single highest-impact retrieval upgrade you can make."

---

## Techniques Summary

| Technique | What It Solves | Performance Gain | Cost |
|-----------|---------------|-----------------|------|
| **HyDE** | Poor query embeddings | +38% nDCG | +1 LLM call/query |
| **RAPTOR** | Cross-section reasoning | +20% accuracy | Indexing overhead |
| **Self-RAG** | Unnecessary retrieval, unverified output | Significant | Fine-tuning required |
| **CRAG** | Irrelevant retrieval | Significant across 4 datasets | +1 evaluator |
| **GraphRAG** | Missing relationships, holistic queries | 26-97% fewer tokens | Graph construction |
| **Contextual Retrieval** | Lost chunk context | 67% fewer failures | +LLM at indexing |
| **RAG Fusion** | Query vocabulary mismatch | Broader coverage | +N retrievals |
| **Adaptive RAG** | Over-retrieval for simple queries | Cost savings | Classifier training |
| **Parent-Child** | Precision-context tradeoff | #1 retrieval precision | Dual indexing |
| **Hybrid + Rerank** | Keyword/semantic gap | +39% on financial docs | +BM25 + reranker |

---

## Recommended Production Stack

```mermaid
flowchart TD
    a0["Query"] --> a1["Adaptive Router"]
    a1 -->|Simple| b1["Direct LLM"]
    a1 -->|Standard| c1["Hybrid Search (BM25 + Dense)"] --> c2["RRF"] --> c3["Reranker"] --> c4["LLM"]
    a1 -->|Complex| d1["Multi-Query + HyDE"] --> d2["Hybrid Search"] --> d3["Reranker"] --> d4["LLM"]
```

With parent-child chunking and contextual retrieval applied at indexing time.

---

*Sources: Atlan, Microsoft Research, Anthropic, Prompting Guide, Machine Learning Mastery, Meilisearch*
