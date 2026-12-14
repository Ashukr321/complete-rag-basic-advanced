# Types of RAG

RAG has evolved from a simple retrieve-and-generate pattern into multiple paradigms, each increasing in sophistication.

---

## 1. Naive RAG (Basic RAG)

The original, straightforward **index → retrieve → generate** pipeline.

```
Documents → Index → User Query → Retrieve → Generate → Response
```

### How It Works
1. Documents are chunked, embedded, and stored in a vector database
2. User query is embedded and matched against stored vectors
3. Top-K chunks are retrieved and stuffed into the prompt
4. LLM generates a response

### Limitations
| Problem | Description |
|---------|-------------|
| **Low Precision** | Retrieved chunks may not align well with the query |
| **Low Recall** | Relevant content gets missed entirely |
| **Hallucination** | Model still generates incorrect information despite context |
| **Redundancy** | Multiple retrieved chunks say the same thing, wasting context window |
| **Staleness** | No mechanism to ensure freshness of indexed data |
| **Over-dependence** | Model relies too heavily on augmented info, ignoring useful parametric knowledge |

---

## 2. Advanced RAG

Addresses Naive RAG's weaknesses by adding optimization at **three stages**:

### Pre-Retrieval Optimization
- **Better chunking** — Semantic chunking, document-aware splitting
- **Index optimization** — Hierarchical indexes, metadata enrichment
- **Query transformation** — Rewrite, expand, or decompose queries before retrieval
- **Data enrichment** — Add metadata (dates, categories, summaries) to chunks

### Retrieval Optimization
- **Fine-tuned embeddings** — Domain-specific embedding models for better relevance
- **Hybrid search** — Combine vector search + keyword search (BM25) for broader recall
- **Multi-query retrieval** — Generate multiple query variants, retrieve for each

### Post-Retrieval Optimization
- **Re-ranking** — Use a cross-encoder model to re-score retrieved chunks by true relevance
- **Compression** — Summarize or filter retrieved content to fit context window limits
- **Deduplication** — Remove redundant chunks before prompting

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

The most flexible paradigm. Treats RAG as a set of **interchangeable modules** that can be rearranged per task.

### Modules
| Module | Function |
|--------|----------|
| **Search** | Traditional or semantic search across various sources |
| **Memory** | Conversation history and long-term context |
| **Fusion** | Combines results from multiple retrieval signals |
| **Routing** | Directs queries to the most appropriate retrieval source |
| **Predict** | Anticipates what information the LLM will need |
| **Task Adapter** | Customizes the pipeline for specific downstream tasks |

### Techniques Used in Modular RAG
- **Hybrid search exploration** — Mix dense + sparse retrieval
- **Recursive retrieval** — Retrieve, then retrieve again based on initial results
- **Sub-queries** — Break complex questions into simpler sub-questions
- **HyDE (Hypothetical Document Embeddings)** — Generate a hypothetical answer, embed it, use that for retrieval
- **StepBack-prompt** — Abstract the query to a higher level before retrieving

---

## 4. Agentic RAG

Instead of a fixed pipeline, an **AI agent** decides when and how to retrieve.

### How It Differs
- **Classic RAG**: Fixed sequence — always search, always retrieve, always generate
- **Agentic RAG**: Agent **reasons** about the query, **decides** which tools to call, **evaluates** intermediate results, and **iterates** until it has enough context

### The ReAct Pattern (Reason + Act)
```mermaid
flowchart TD
    u1["User Query"] --> r1["Reason (Plan)"]
    r1 --> a1["Act (Search, API, SQL...)"]
    a1 --> e1["Evaluate Results"]
    e1 -->|Not enough? Loop back| r1
    e1 -->|Sufficient| g1["Generate Response"]
```

### When to Use Agentic RAG (Microsoft)
- Multi-step reasoning across multiple sources
- Dynamic source selection at runtime
- Query decomposition (complex → sub-queries)
- Iterative refinement (first retrieval pass insufficient)
- Action and retrieval in the same workflow

### Tradeoffs
| Aspect | Classic RAG | Agentic RAG |
|--------|------------|-------------|
| Latency | ~2-3 seconds | ~8-15 seconds (3-5 tool calls) |
| Cost | Lower (single retrieval) | Higher (multiple model calls) |
| Complexity | Simple pipeline | Requires guardrails and monitoring |
| Accuracy | Good for simple queries | Better for complex, multi-step queries |

---

## 5. GraphRAG

Uses **knowledge graphs** instead of (or alongside) vector databases for retrieval.

### How It Works
1. Extract entities and relationships from documents
2. Build a knowledge graph (nodes = entities, edges = relationships)
3. Query the graph for structured context
4. Combine graph context with vector retrieval results
5. Generate response

### When to Use
- Data has complex relationships (organizational hierarchies, supply chains)
- Queries span multiple documents and require connecting information
- Need to understand entity relationships, not just text similarity
- Diverse statistical data, historical data, quantitative queries

### Tools
- Microsoft GraphRAG (open-source)
- Neo4j + LangChain integration
- Amazon Neptune

---

## 6. Multimodal RAG

Extends RAG beyond text to process **images, tables, audio, and video**.

### Architecture (IBM)
Uses modality-specific encoders:
- **CNNs** for images
- **Transformers** for text
- **wav2vec** for audio
- **Video encoders** for video frames

All modalities are embedded into a shared vector space for unified retrieval.

### Tools
- IBM watsonx (multimodal RAG support)
- Azure Content Understanding (unified chunking across documents, images, video, audio)
- Google Cloud multimodal embeddings

---

## Comparison Table

| Type | Complexity | Best For | Key Feature |
|------|-----------|----------|-------------|
| **Naive RAG** | Low | Simple Q&A, prototypes | Basic retrieve-and-generate |
| **Advanced RAG** | Medium | Production systems | Pre/post-retrieval optimization |
| **Modular RAG** | High | Complex, varied tasks | Interchangeable modules |
| **Agentic RAG** | High | Multi-step reasoning | Agent decides retrieval strategy |
| **GraphRAG** | High | Relationship-heavy data | Knowledge graph retrieval |
| **Multimodal RAG** | High | Mixed media (text + images + audio) | Cross-modal embedding |

---

*Sources: Prompting Guide, Microsoft, IBM, Salesforce*
