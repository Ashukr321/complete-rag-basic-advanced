# RAG Pipeline Components

A production RAG system is a pipeline of discrete stages. Each stage has its own strategies, tradeoffs, and tooling.

---

## 1. Document Loading & Ingestion

The first step: get your data into the pipeline.

### Supported Formats
- **Text**: PDF, Word, PowerPoint, HTML, Markdown, plain text
- **Structured**: CSV, JSON, Excel, SQL databases
- **Semi-structured**: Emails, chat logs, XML
- **Rich Media**: Images, audio, video (multimodal RAG)

### Tools for Ingestion
| Tool | Formats | Notes |
|------|---------|-------|
| LlamaIndex (LlamaHub) | 160+ connectors | S3, Notion, Slack, Confluence, etc. |
| LangChain Document Loaders | 80+ loaders | PDF, CSV, HTML, Git, etc. |
| Azure Document Intelligence | Invoices, receipts, forms | OCR + layout analysis |
| Unstructured.io | Most formats | Open-source parsing library |

---

## 2. Chunking

Breaking documents into smaller pieces for embedding and retrieval.

### Why Chunking Matters
- **Too large** → Embeddings become too general, retrieval loses precision
- **Too small** → Chunks lose semantic coherency, context is fragmented
- Chunk size is one of the most impactful hyperparameters in a RAG system

### Chunking Strategies

| Strategy | How It Works | Best For |
|----------|-------------|----------|
| **Fixed-size** | Split every N tokens/characters with optional overlap | Simple, fast, general-purpose |
| **Sentence-based** | Split on sentence boundaries | Preserving complete thoughts |
| **Recursive** | Split by paragraph → sentence → word, stopping when chunks fit | Most documents (LangChain default) |
| **Semantic** | Use embeddings to group conceptually similar content | High precision (higher cost) |
| **Document-aware** | Respect document structure (headers, sections, tables) | Structured documents (HTML, Markdown) |
| **Agentic chunking** | Use an LLM to decide optimal chunk boundaries | Complex, mixed-format documents |

### Best Practices (IBM RAG Cookbook)
- Use **overlapping chunks** to preserve context at boundaries
- **Dynamically adjust** chunk sizes based on document context
- **Enrich chunks with metadata** — title, summary, keywords, dates
- For HTML, break based on **HTML tags** (headings, sections)
- Smaller chunks tend to outperform for models with smaller context windows

---

## 3. Embedding

Converting text chunks into numerical vector representations.

### How Embeddings Work
```mermaid
flowchart TD
  a1["#quot;RAG improves LLM accuracy#quot;"] --> a2["Embedding Model"] --> a3["[0.023, -0.156, 0.891, ..., 0.445]<br/>(768 to 3072 dimensions)"]
```

Semantically similar text produces vectors that are **close together** in the vector space.

### Popular Embedding Models

| Model | Dimensions | Provider | Notes |
|-------|-----------|----------|-------|
| `text-embedding-3-small` | 1536 | OpenAI | Good balance of cost/quality |
| `text-embedding-3-large` | 3072 | OpenAI | Highest quality |
| `embed-english-v3.0` | 1024 | Cohere | Strong multilingual support |
| `BGE-large-EN` | 1024 | BAAI | Open-source, fine-tunable |
| `all-MiniLM-L6-v2` | 384 | Sentence-Transformers | Lightweight, fast |
| `nomic-embed-text` | 768 | Nomic | Open-source, long context |

### Key Rule
> The **same embedding model** must be used at both indexing time and query time. Mixing models produces incompatible vector spaces.

### Fine-Tuning Embeddings
For domain-specific applications, fine-tuning the embedding model on your data improves retrieval accuracy significantly. BAAI's BGE models are commonly fine-tuned for specialized fields.

---

## 4. Vector Storage

Where embeddings live for fast similarity search.

### How Vector Search Works
1. Query is embedded into a vector
2. Vector database computes similarity (cosine, dot product, or L2 distance) against all stored vectors
3. Returns top-K most similar chunks

### Common Distance Metrics
| Metric | Formula | Use Case |
|--------|---------|----------|
| **Cosine Similarity** | Angle between vectors | Most common for text |
| **Dot Product** | Magnitude-aware similarity | When vector magnitude matters |
| **L2 (Euclidean)** | Straight-line distance | Spatial data |

### Index Types
| Index | Speed | Accuracy | Memory |
|-------|-------|----------|--------|
| **Flat** | Slow (exact) | 100% | High |
| **HNSW** | Fast | ~95-99% | Medium |
| **IVF** | Fast | ~95-98% | Medium |
| **PQ** | Fastest | Variable | Low |

See [05-vector-databases.md](05-vector-databases.md) for a full comparison of vector database options.

---

## 5. Retrieval

Finding the most relevant chunks for a given query.

### Retrieval Strategies

| Strategy | How It Works | Pros | Cons |
|----------|-------------|------|------|
| **Dense Retrieval** | Vector similarity search | Captures semantic meaning | Misses exact keyword matches |
| **Sparse Retrieval (BM25)** | Keyword/term frequency matching | Good for exact terms, names | Misses semantic relationships |
| **Hybrid Search** | Combines dense + sparse with fusion | Best of both worlds | More complex to tune |

### Hybrid Search (Recommended for Production)
Combines vector search and BM25 keyword search, then fuses results using algorithms like **Reciprocal Rank Fusion (RRF)**.

```mermaid
flowchart TD
  a1["User Query"] --> a2["Vector Search"] --> a3["Results A"]
  a1 --> b2["BM25 Search"] --> b3["Results B"]
  a3 --> f1["Reciprocal Rank Fusion"]
  b3 --> f1
  f1 --> f2["Merged Top-K Results"]
```

### Re-Ranking
After initial retrieval, a **cross-encoder re-ranker** rescores results by reading the full query-document pair:

1. Initial retrieval returns top-50 candidates
2. Cross-encoder scores each (query, chunk) pair for true relevance
3. Top 3-10 re-ranked results are passed to the LLM

Popular re-rankers: Cohere Rerank, `cross-encoder/ms-marco-MiniLM-L-6-v2`, Jina Reranker

### Query Transformation Techniques
| Technique | Description |
|-----------|-------------|
| **Query Rewriting** | Rephrase for better retrieval (rules-based or ML-based) |
| **Query Expansion** | Add related terms to broaden recall |
| **Sub-query Decomposition** | Break complex query into simpler sub-queries |
| **HyDE** | Generate hypothetical answer, embed that for retrieval |
| **Step-Back Prompting** | Abstract query to a higher level |

---

## 6. Augmentation (Prompt Construction)

Combining retrieved context with the user query into a prompt for the LLM.

### Typical Prompt Template
```
System: You are a helpful assistant. Answer the question based ONLY 
on the provided context. If the context doesn't contain the answer, 
say "I don't have enough information to answer that."

Context:
{retrieved_chunk_1}
{retrieved_chunk_2}
{retrieved_chunk_3}

Question: {user_query}

Answer:
```

### Key Considerations
- **Context window limits** — Don't exceed the LLM's max tokens
- **Chunk ordering** — Place most relevant chunks first
- **Instruction clarity** — Tell the model to only use provided context
- **Citation instructions** — Ask the model to cite which chunks it used

---

## 7. Generation

The LLM produces the final response using the augmented prompt.

### Generation Considerations
- **Temperature** — Lower (0.0-0.3) for factual RAG; higher for creative tasks
- **Max tokens** — Set appropriate output length
- **Stop sequences** — Prevent runaway generation
- **Grounding** — Instruct the model to only use provided context

### Post-Generation
- **Citation extraction** — Map response claims to source chunks
- **Hallucination detection** — Verify response is grounded in retrieved context
- **Formatting** — Structure the output for the end user

---

## Complete Pipeline Summary

```mermaid
flowchart TD
  d1["Documents"] --> d2["Load"] --> d3["Chunk"] --> d4["Embed"] --> d5["Store"]
  q1["User Query"] --> q2["Embed"] --> q3["Retrieve"] --> q4["Re-rank"] --> q5["Augment Prompt"] --> q6["LLM"] --> q7["Response"]
  d5 --> q3
```

---

*Sources: IBM RAG Cookbook, Microsoft, AWS, Prompting Guide, LangChain, LlamaIndex*
