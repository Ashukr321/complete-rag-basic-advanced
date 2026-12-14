# RAG Pipeline ke Components

Ek production RAG system alag-alag stages ki ek pipeline hota hai. Har stage ki apni strategies, tradeoffs aur tooling hoti hai.

---

## 1. Document Loading & Ingestion

Pehla step: apna data pipeline mein laana.

### Supported Formats
- **Text**: PDF, Word, PowerPoint, HTML, Markdown, plain text
- **Structured**: CSV, JSON, Excel, SQL databases
- **Semi-structured**: Emails, chat logs, XML
- **Rich Media**: Images, audio, video (multimodal RAG)

### Ingestion ke liye Tools
| Tool | Formats | Notes |
|------|---------|-------|
| LlamaIndex (LlamaHub) | 160+ connectors | S3, Notion, Slack, Confluence, etc. |
| LangChain Document Loaders | 80+ loaders | PDF, CSV, HTML, Git, etc. |
| Azure Document Intelligence | Invoices, receipts, forms | OCR + layout analysis |
| Unstructured.io | Zyada tar formats | Open-source parsing library |

---

## 2. Chunking

Embedding aur retrieval ke liye documents ko chhote pieces mein todna.

### Chunking Kyun Important Hai
- **Bahut bada** → Embeddings bahut general ho jaate hain, retrieval ki precision kam ho jaati hai
- **Bahut chhota** → Chunks semantic coherency kho dete hain, context toot jaata hai
- Chunk size RAG system ke sabse impactful hyperparameters mein se ek hai

### Chunking Strategies

| Strategy | Kaise Kaam Karti Hai | Best For |
|----------|-------------|----------|
| **Fixed-size** | Har N tokens/characters par split, optional overlap ke saath | Simple, fast, general-purpose |
| **Sentence-based** | Sentence boundaries par split | Complete thoughts ko preserve karna |
| **Recursive** | Paragraph → sentence → word ke order mein split, jab tak chunks fit na ho jaayein | Zyada tar documents (LangChain default) |
| **Semantic** | Embeddings use karke conceptually similar content ko group karna | High precision (cost zyada) |
| **Document-aware** | Document structure (headers, sections, tables) ko respect karna | Structured documents (HTML, Markdown) |
| **Agentic chunking** | LLM se optimal chunk boundaries decide karwana | Complex, mixed-format documents |

### Best Practices (IBM RAG Cookbook)
- Boundaries par context preserve karne ke liye **overlapping chunks** use karo
- Document context ke basis par chunk sizes ko **dynamically adjust** karo
- **Chunks ko metadata se enrich karo** — title, summary, keywords, dates
- HTML ke liye **HTML tags** (headings, sections) ke basis par break karo
- Chhote context windows wale models ke liye chhote chunks usually better perform karte hain

---

## 3. Embedding

Text chunks ko numerical vector representations mein convert karna.

### Embeddings Kaise Kaam Karte Hain
```mermaid
flowchart TD
  a1["#quot;RAG improves LLM accuracy#quot;"] --> a2["Embedding Model"] --> a3["[0.023, -0.156, 0.891, ..., 0.445]<br/>(768 to 3072 dimensions)"]
```

Semantically similar text aise vectors produce karta hai jo vector space mein **ek-dusre ke paas** hote hain.

### Popular Embedding Models

| Model | Dimensions | Provider | Notes |
|-------|-----------|----------|-------|
| `text-embedding-3-small` | 1536 | OpenAI | Cost/quality ka achha balance |
| `text-embedding-3-large` | 3072 | OpenAI | Sabse high quality |
| `embed-english-v3.0` | 1024 | Cohere | Strong multilingual support |
| `BGE-large-EN` | 1024 | BAAI | Open-source, fine-tunable |
| `all-MiniLM-L6-v2` | 384 | Sentence-Transformers | Lightweight, fast |
| `nomic-embed-text` | 768 | Nomic | Open-source, long context |

### Key Rule
> Indexing time aur query time dono par **same embedding model** use hona chahiye. Models mix karne se incompatible vector spaces bante hain.

### Embeddings ko Fine-Tune Karna
Domain-specific applications ke liye, apne data par embedding model ko fine-tune karne se retrieval accuracy kaafi improve hoti hai. BAAI ke BGE models ko aksar specialized fields ke liye fine-tune kiya jaata hai.

---

## 4. Vector Storage

Jahan embeddings fast similarity search ke liye store hote hain.

### Vector Search Kaise Kaam Karta Hai
1. Query ko ek vector mein embed kiya jaata hai
2. Vector database saare stored vectors ke against similarity (cosine, dot product, ya L2 distance) compute karta hai
3. Top-K sabse similar chunks return karta hai

### Common Distance Metrics
| Metric | Formula | Use Case |
|--------|---------|----------|
| **Cosine Similarity** | Vectors ke beech ka angle | Text ke liye sabse common |
| **Dot Product** | Magnitude-aware similarity | Jab vector magnitude matter kare |
| **L2 (Euclidean)** | Straight-line distance | Spatial data |

### Index Types
| Index | Speed | Accuracy | Memory |
|-------|-------|----------|--------|
| **Flat** | Slow (exact) | 100% | High |
| **HNSW** | Fast | ~95-99% | Medium |
| **IVF** | Fast | ~95-98% | Medium |
| **PQ** | Fastest | Variable | Low |

Vector database options ke full comparison ke liye [05-vector-databases.md](05-vector-databases.md) dekho.

---

## 5. Retrieval

Kisi given query ke liye sabse relevant chunks dhoondhna.

### Retrieval Strategies

| Strategy | Kaise Kaam Karti Hai | Pros | Cons |
|----------|-------------|------|------|
| **Dense Retrieval** | Vector similarity search | Semantic meaning capture karta hai | Exact keyword matches miss kar deta hai |
| **Sparse Retrieval (BM25)** | Keyword/term frequency matching | Exact terms aur names ke liye achha | Semantic relationships miss kar deta hai |
| **Hybrid Search** | Dense + sparse ko fusion se combine karta hai | Dono ka best | Tune karna zyada complex hai |

### Hybrid Search (Production ke liye Recommended)
Vector search aur BM25 keyword search ko combine karta hai, phir **Reciprocal Rank Fusion (RRF)** jaise algorithms se results ko fuse karta hai.

```mermaid
flowchart TD
  a1["User Query"] --> a2["Vector Search"] --> a3["Results A"]
  a1 --> b2["BM25 Search"] --> b3["Results B"]
  a3 --> f1["Reciprocal Rank Fusion"]
  b3 --> f1
  f1 --> f2["Merged Top-K Results"]
```

### Re-Ranking
Initial retrieval ke baad, ek **cross-encoder re-ranker** poora query-document pair padhkar results ko dobara score karta hai:

1. Initial retrieval top-50 candidates return karta hai
2. Cross-encoder har (query, chunk) pair ko true relevance ke liye score karta hai
3. Top 3-10 re-ranked results LLM ko pass kiye jaate hain

Popular re-rankers: Cohere Rerank, `cross-encoder/ms-marco-MiniLM-L-6-v2`, Jina Reranker

### Query Transformation Techniques
| Technique | Description |
|-----------|-------------|
| **Query Rewriting** | Better retrieval ke liye query ko rephrase karna (rules-based ya ML-based) |
| **Query Expansion** | Recall badhane ke liye related terms add karna |
| **Sub-query Decomposition** | Complex query ko simple sub-queries mein todna |
| **HyDE** | Hypothetical answer generate karo, aur retrieval ke liye usi ko embed karo |
| **Step-Back Prompting** | Query ko higher level par abstract karna |

---

## 6. Augmentation (Prompt Construction)

Retrieved context ko user query ke saath combine karke LLM ke liye ek prompt banana.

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
- **Context window limits** — LLM ke max tokens se zyada mat jaao
- **Chunk ordering** — Sabse relevant chunks ko pehle rakho
- **Instruction clarity** — Model ko bolo ki sirf provided context use kare
- **Citation instructions** — Model se kaho ki usne kaunse chunks use kiye, unhe cite kare

---

## 7. Generation

LLM augmented prompt use karke final response produce karta hai.

### Generation Considerations
- **Temperature** — Factual RAG ke liye kam (0.0-0.3); creative tasks ke liye zyada
- **Max tokens** — Sahi output length set karo
- **Stop sequences** — Runaway generation ko roko
- **Grounding** — Model ko instruct karo ki sirf provided context use kare

### Post-Generation
- **Citation extraction** — Response ke claims ko source chunks se map karna
- **Hallucination detection** — Verify karna ki response retrieved context mein grounded hai
- **Formatting** — End user ke liye output ko structure karna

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
