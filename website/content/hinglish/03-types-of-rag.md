# RAG ke Types

RAG ek simple retrieve-and-generate pattern se evolve hokar multiple paradigms mein badal gaya hai, aur har ek pichhle se zyada sophisticated hai.

---

## 1. Naive RAG (Basic RAG)

Original, seedha-saadha **index → retrieve → generate** pipeline.

```
Documents → Index → User Query → Retrieve → Generate → Response
```

### Yeh Kaise Kaam Karta Hai
1. Documents ko chunk, embed karke vector database mein store kiya jaata hai
2. User query ko embed karke stored vectors se match kiya jaata hai
3. Top-K chunks retrieve karke prompt mein bhar diye jaate hain
4. LLM ek response generate karta hai

### Limitations
| Problem | Description |
|---------|-------------|
| **Low Precision** | Retrieved chunks query ke saath achhe se align nahi bhi ho sakte |
| **Low Recall** | Relevant content poori tarah miss ho jaata hai |
| **Hallucination** | Context hone ke bawajood model galat information generate kar deta hai |
| **Redundancy** | Kai retrieved chunks same baat bolte hain, jisse context window waste hoti hai |
| **Staleness** | Indexed data fresh rahe, iska koi mechanism nahi hai |
| **Over-dependence** | Model augmented info par zyada hi depend karta hai aur useful parametric knowledge ko ignore kar deta hai |

---

## 2. Advanced RAG

Naive RAG ki weaknesses ko **teen stages** par optimization add karke address karta hai:

### Pre-Retrieval Optimization
- **Better chunking** — Semantic chunking, document-aware splitting
- **Index optimization** — Hierarchical indexes, metadata enrichment
- **Query transformation** — Retrieval se pehle queries ko rewrite, expand ya decompose karna
- **Data enrichment** — Chunks mein metadata (dates, categories, summaries) add karna

### Retrieval Optimization
- **Fine-tuned embeddings** — Better relevance ke liye domain-specific embedding models
- **Hybrid search** — Broader recall ke liye vector search + keyword search (BM25) combine karna
- **Multi-query retrieval** — Query ke multiple variants generate karna, aur har ek ke liye retrieve karna

### Post-Retrieval Optimization
- **Re-ranking** — Cross-encoder model use karke retrieved chunks ko true relevance ke hisaab se re-score karna
- **Compression** — Retrieved content ko summarize ya filter karna taaki context window limits mein fit ho
- **Deduplication** — Prompting se pehle redundant chunks hata dena

```mermaid
flowchart LR
    subgraph pre["Pre-Retrieval"]
        p1["Query rewrite<br/>Metadata<br/>Better chunks"]
    end
    subgraph ret["Retrieval"]
        r1["Hybrid search<br/>Fine-tuned embeddings"]
    end
    subgraph post["Post-Retrieval"]
        o1["Re-ranking<br/>Compression<br/>Deduplication"]
    end
    pre --> ret --> post --> llm["LLM"]
```

---

## 3. Modular RAG

Sabse flexible paradigm. Yeh RAG ko **interchangeable modules** ke ek set ki tarah treat karta hai jinhe har task ke hisaab se rearrange kiya ja sakta hai.

### Modules
| Module | Function |
|--------|----------|
| **Search** | Alag-alag sources par traditional ya semantic search |
| **Memory** | Conversation history aur long-term context |
| **Fusion** | Multiple retrieval signals ke results ko combine karta hai |
| **Routing** | Queries ko sabse appropriate retrieval source ki taraf bhejta hai |
| **Predict** | Anticipate karta hai ki LLM ko kaunsi information chahiye hogi |
| **Task Adapter** | Pipeline ko specific downstream tasks ke liye customize karta hai |

### Modular RAG mein Use Hone Wali Techniques
- **Hybrid search exploration** — Dense + sparse retrieval ko mix karna
- **Recursive retrieval** — Retrieve karo, phir initial results ke basis par dobara retrieve karo
- **Sub-queries** — Complex questions ko simple sub-questions mein todna
- **HyDE (Hypothetical Document Embeddings)** — Ek hypothetical answer generate karo, use embed karo, aur usi ko retrieval ke liye use karo
- **StepBack-prompt** — Retrieve karne se pehle query ko ek higher level par abstract karna

---

## 4. Agentic RAG

Fixed pipeline ki jagah, ek **AI agent** decide karta hai ki kab aur kaise retrieve karna hai.

### Yeh Kaise Alag Hai
- **Classic RAG**: Fixed sequence — hamesha search, hamesha retrieve, hamesha generate
- **Agentic RAG**: Agent query ke baare mein **reason** karta hai, **decide** karta hai ki kaunse tools call karne hain, intermediate results ko **evaluate** karta hai, aur tab tak **iterate** karta hai jab tak usse enough context na mil jaaye

### ReAct Pattern (Reason + Act)
```mermaid
flowchart TD
    u1["User Query"] --> r1["Reason (Plan)"]
    r1 --> a1["Act (Search, API, SQL...)"]
    a1 --> e1["Evaluate Results"]
    e1 -->|Not enough? Loop back| r1
    e1 -->|Sufficient| g1["Generate Response"]
```

### Agentic RAG Kab Use Karein (Microsoft)
- Multiple sources par multi-step reasoning
- Runtime par dynamic source selection
- Query decomposition (complex → sub-queries)
- Iterative refinement (jab pehla retrieval pass insufficient ho)
- Same workflow mein action aur retrieval dono

### Tradeoffs
| Aspect | Classic RAG | Agentic RAG |
|--------|------------|-------------|
| Latency | ~2-3 seconds | ~8-15 seconds (3-5 tool calls) |
| Cost | Kam (single retrieval) | Zyada (multiple model calls) |
| Complexity | Simple pipeline | Guardrails aur monitoring chahiye |
| Accuracy | Simple queries ke liye achha | Complex, multi-step queries ke liye better |

---

## 5. GraphRAG

Retrieval ke liye vector databases ki jagah (ya unke saath) **knowledge graphs** use karta hai.

### Yeh Kaise Kaam Karta Hai
1. Documents se entities aur relationships extract karo
2. Ek knowledge graph banao (nodes = entities, edges = relationships)
3. Structured context ke liye graph ko query karo
4. Graph context ko vector retrieval results ke saath combine karo
5. Response generate karo

### Kab Use Karein
- Data mein complex relationships hon (organizational hierarchies, supply chains)
- Queries multiple documents tak phaili hon aur information connect karni pade
- Sirf text similarity nahi, entity relationships samajhne ki zaroorat ho
- Diverse statistical data, historical data, quantitative queries

### Tools
- Microsoft GraphRAG (open-source)
- Neo4j + LangChain integration
- Amazon Neptune

---

## 6. Multimodal RAG

RAG ko text se aage badhakar **images, tables, audio aur video** process karne layak banata hai.

### Architecture (IBM)
Modality-specific encoders use karta hai:
- Images ke liye **CNNs**
- Text ke liye **Transformers**
- Audio ke liye **wav2vec**
- Video frames ke liye **Video encoders**

Saari modalities ko unified retrieval ke liye ek shared vector space mein embed kiya jaata hai.

### Tools
- IBM watsonx (multimodal RAG support)
- Azure Content Understanding (documents, images, video, audio par unified chunking)
- Google Cloud multimodal embeddings

---

## Comparison Table

| Type | Complexity | Best For | Key Feature |
|------|-----------|----------|-------------|
| **Naive RAG** | Low | Simple Q&A, prototypes | Basic retrieve-and-generate |
| **Advanced RAG** | Medium | Production systems | Pre/post-retrieval optimization |
| **Modular RAG** | High | Complex, varied tasks | Interchangeable modules |
| **Agentic RAG** | High | Multi-step reasoning | Agent khud retrieval strategy decide karta hai |
| **GraphRAG** | High | Relationship-heavy data | Knowledge graph retrieval |
| **Multimodal RAG** | High | Mixed media (text + images + audio) | Cross-modal embedding |

---

*Sources: Prompting Guide, Microsoft, IBM, Salesforce*
