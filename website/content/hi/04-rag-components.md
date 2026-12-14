# RAG Pipeline के Components

एक production RAG system अलग-अलग stages की एक pipeline होता है। हर stage की अपनी strategies, tradeoffs और tooling होती है।

---

## 1. Document Loading और Ingestion

पहला कदम: अपना data pipeline में लाना।

### Supported Formats
- **Text**: PDF, Word, PowerPoint, HTML, Markdown, plain text
- **Structured**: CSV, JSON, Excel, SQL databases
- **Semi-structured**: Emails, chat logs, XML
- **Rich Media**: Images, audio, video (multimodal RAG)

### Ingestion के लिए Tools
| Tool | Formats | Notes |
|------|---------|-------|
| LlamaIndex (LlamaHub) | 160+ connectors | S3, Notion, Slack, Confluence आदि |
| LangChain Document Loaders | 80+ loaders | PDF, CSV, HTML, Git आदि |
| Azure Document Intelligence | Invoices, receipts, forms | OCR + layout analysis |
| Unstructured.io | ज़्यादातर formats | Open-source parsing library |

---

## 2. Chunking

Embedding और retrieval के लिए documents को छोटे टुकड़ों में तोड़ना।

### Chunking क्यों मायने रखती है
- **बहुत बड़े** → Embeddings बहुत general हो जाते हैं, retrieval की precision कम हो जाती है
- **बहुत छोटे** → Chunks अपना semantic तालमेल खो देते हैं, context टुकड़ों में बँट जाता है
- Chunk size किसी RAG system के सबसे ज़्यादा असर डालने वाले hyperparameters में से एक है

### Chunking Strategies

| Strategy | यह कैसे काम करती है | किसके लिए सबसे अच्छी |
|----------|-------------|----------|
| **Fixed-size** | हर N tokens/characters पर split, optional overlap के साथ | सरल, तेज़, general-purpose |
| **Sentence-based** | Sentence boundaries पर split | पूरे विचारों को सुरक्षित रखने के लिए |
| **Recursive** | Paragraph → sentence → word के क्रम में split, जब तक chunks फ़िट न हो जाएँ | ज़्यादातर documents (LangChain default) |
| **Semantic** | Embeddings से conceptually मिलते-जुलते content को group करना | High precision (ज़्यादा लागत) |
| **Document-aware** | Document structure (headers, sections, tables) का ध्यान रखना | Structured documents (HTML, Markdown) |
| **Agentic chunking** | LLM से सबसे अच्छी chunk boundaries तय करवाना | जटिल, mixed-format documents |

### Best Practices (IBM RAG Cookbook)
- Boundaries पर context बचाए रखने के लिए **overlapping chunks** इस्तेमाल करें
- Document के context के हिसाब से chunk sizes को **dynamically adjust** करें
- **Chunks को metadata से enrich करें** — title, summary, keywords, dates
- HTML के लिए **HTML tags** (headings, sections) के आधार पर तोड़ें
- छोटी context windows वाले models के लिए छोटे chunks आम तौर पर बेहतर प्रदर्शन करते हैं

---

## 3. Embedding

Text chunks को numerical vector representations में बदलना।

### Embeddings कैसे काम करते हैं
```mermaid
flowchart TD
  a1["#quot;RAG improves LLM accuracy#quot;"] --> a2["Embedding Model"] --> a3["[0.023, -0.156, 0.891, ..., 0.445]<br/>(768 to 3072 dimensions)"]
```

अर्थ में मिलता-जुलता text ऐसे vectors बनाता है जो vector space में एक-दूसरे के **पास-पास** होते हैं।

### लोकप्रिय Embedding Models

| Model | Dimensions | Provider | Notes |
|-------|-----------|----------|-------|
| `text-embedding-3-small` | 1536 | OpenAI | Cost/quality का अच्छा संतुलन |
| `text-embedding-3-large` | 3072 | OpenAI | सबसे ऊँची quality |
| `embed-english-v3.0` | 1024 | Cohere | मज़बूत multilingual support |
| `BGE-large-EN` | 1024 | BAAI | Open-source, fine-tune किया जा सकता है |
| `all-MiniLM-L6-v2` | 384 | Sentence-Transformers | हल्का, तेज़ |
| `nomic-embed-text` | 768 | Nomic | Open-source, long context |

### मुख्य नियम
> Indexing time और query time दोनों पर **एक ही embedding model** इस्तेमाल होना चाहिए। अलग-अलग models मिलाने से incompatible vector spaces बनते हैं।

### Embeddings की Fine-Tuning
Domain-specific applications के लिए, अपने data पर embedding model को fine-tune करने से retrieval accuracy काफ़ी बढ़ जाती है। Specialized fields के लिए BAAI के BGE models आम तौर पर fine-tune किए जाते हैं।

---

## 4. Vector Storage

जहाँ तेज़ similarity search के लिए embeddings रखे जाते हैं।

### Vector Search कैसे काम करती है
1. Query को एक vector में embed किया जाता है
2. Vector database सभी stored vectors के साथ similarity (cosine, dot product या L2 distance) compute करता है
3. Top-K सबसे मिलते-जुलते chunks लौटाता है

### आम Distance Metrics
| Metric | Formula | Use Case |
|--------|---------|----------|
| **Cosine Similarity** | Vectors के बीच का कोण | Text के लिए सबसे आम |
| **Dot Product** | Magnitude को ध्यान में रखने वाली similarity | जब vector magnitude मायने रखता हो |
| **L2 (Euclidean)** | सीधी रेखा की दूरी | Spatial data |

### Index Types
| Index | Speed | Accuracy | Memory |
|-------|-------|----------|--------|
| **Flat** | धीमा (exact) | 100% | ज़्यादा |
| **HNSW** | तेज़ | ~95-99% | मध्यम |
| **IVF** | तेज़ | ~95-98% | मध्यम |
| **PQ** | सबसे तेज़ | बदलती रहती है | कम |

Vector database विकल्पों की पूरी तुलना के लिए [05-vector-databases.md](05-vector-databases.md) देखें।

---

## 5. Retrieval

किसी दी गई query के लिए सबसे relevant chunks ढूँढना।

### Retrieval Strategies

| Strategy | यह कैसे काम करती है | फ़ायदे | नुकसान |
|----------|-------------|------|------|
| **Dense Retrieval** | Vector similarity search | Semantic अर्थ पकड़ती है | Exact keyword matches छूट जाते हैं |
| **Sparse Retrieval (BM25)** | Keyword/term frequency matching | Exact terms, नामों के लिए अच्छी | Semantic relationships छूट जाते हैं |
| **Hybrid Search** | Fusion के साथ dense + sparse को जोड़ती है | दोनों का सबसे अच्छा हिस्सा | Tune करना ज़्यादा जटिल |

### Hybrid Search (Production के लिए recommended)
Vector search और BM25 keyword search को जोड़ती है, फिर **Reciprocal Rank Fusion (RRF)** जैसे algorithms से results को fuse करती है।

```mermaid
flowchart TD
  a1["User Query"] --> a2["Vector Search"] --> a3["Results A"]
  a1 --> b2["BM25 Search"] --> b3["Results B"]
  a3 --> f1["Reciprocal Rank Fusion"]
  b3 --> f1
  f1 --> f2["Merged Top-K Results"]
```

### Re-Ranking
शुरुआती retrieval के बाद, एक **cross-encoder re-ranker** पूरे query-document pair को पढ़कर results को दोबारा score करता है:

1. शुरुआती retrieval top-50 candidates लौटाता है
2. Cross-encoder हर (query, chunk) pair को असली relevance के लिए score करता है
3. Top 3-10 re-ranked results LLM को भेजे जाते हैं

लोकप्रिय re-rankers: Cohere Rerank, `cross-encoder/ms-marco-MiniLM-L-6-v2`, Jina Reranker

### Query Transformation Techniques
| Technique | विवरण |
|-----------|-------------|
| **Query Rewriting** | बेहतर retrieval के लिए query को दूसरे शब्दों में लिखना (rules-based या ML-based) |
| **Query Expansion** | Recall बढ़ाने के लिए related terms जोड़ना |
| **Sub-query Decomposition** | जटिल query को आसान sub-queries में तोड़ना |
| **HyDE** | काल्पनिक answer generate करना, retrieval के लिए उसे embed करना |
| **Step-Back Prompting** | Query को ऊँचे (abstract) स्तर पर ले जाना |

---

## 6. Augmentation (Prompt Construction)

Retrieved context को user query के साथ जोड़कर LLM के लिए prompt बनाना।

### सामान्य Prompt Template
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

### मुख्य बातें
- **Context window limits** — LLM के max tokens से ज़्यादा न जाएँ
- **Chunk ordering** — सबसे relevant chunks पहले रखें
- **स्पष्ट instructions** — Model को बताएँ कि सिर्फ़ दिए गए context का इस्तेमाल करे
- **Citation instructions** — Model से कहें कि वह बताए कि उसने कौन-से chunks इस्तेमाल किए

---

## 7. Generation

LLM augmented prompt का इस्तेमाल करके final response बनाता है।

### Generation से जुड़ी बातें
- **Temperature** — Factual RAG के लिए कम (0.0-0.3); creative tasks के लिए ज़्यादा
- **Max tokens** — उपयुक्त output length तय करें
- **Stop sequences** — बेकाबू generation को रोकें
- **Grounding** — Model को सिर्फ़ दिए गए context का इस्तेमाल करने का निर्देश दें

### Post-Generation
- **Citation extraction** — Response के दावों को source chunks से map करना
- **Hallucination detection** — Verify करना कि response retrieved context पर आधारित है
- **Formatting** — End user के लिए output को structure करना

---

## पूरी Pipeline का सारांश

```mermaid
flowchart TD
  d1["Documents"] --> d2["Load"] --> d3["Chunk"] --> d4["Embed"] --> d5["Store"]
  q1["User Query"] --> q2["Embed"] --> q3["Retrieve"] --> q4["Re-rank"] --> q5["Augment Prompt"] --> q6["LLM"] --> q7["Response"]
  d5 --> q3
```

---

*स्रोत: IBM RAG Cookbook, Microsoft, AWS, Prompting Guide, LangChain, LlamaIndex*
