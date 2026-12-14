# RAG के प्रकार

RAG एक सीधे-सादे retrieve-and-generate pattern से विकसित होकर कई paradigms में बदल चुका है, और हर paradigm पिछले से ज़्यादा sophisticated है।

---

## 1. Naive RAG (Basic RAG)

मूल, सीधी-सादी **index → retrieve → generate** pipeline।

```
Documents → Index → User Query → Retrieve → Generate → Response
```

### यह कैसे काम करता है
1. Documents को chunk, embed करके vector database में store किया जाता है
2. User query को embed करके stored vectors से match किया जाता है
3. Top-K chunks retrieve करके prompt में भर दिए जाते हैं
4. LLM response generate करता है

### सीमाएँ
| समस्या | विवरण |
|---------|-------------|
| **कम Precision** | Retrieve हुए chunks query से ठीक से मेल नहीं खाते |
| **कम Recall** | Relevant content पूरी तरह छूट जाता है |
| **Hallucination** | Context होने के बावजूद model गलत जानकारी generate करता है |
| **Redundancy** | कई retrieved chunks एक ही बात कहते हैं, जिससे context window बर्बाद होती है |
| **पुरानी जानकारी (Staleness)** | Indexed data को fresh रखने का कोई तरीका नहीं |
| **ज़रूरत से ज़्यादा निर्भरता** | Model augmented जानकारी पर बहुत ज़्यादा निर्भर हो जाता है और उपयोगी parametric knowledge को नज़रअंदाज़ कर देता है |

---

## 2. Advanced RAG

Naive RAG की कमज़ोरियों को **तीन stages** पर optimization जोड़कर दूर करता है:

### Pre-Retrieval Optimization
- **बेहतर chunking** — Semantic chunking, document-aware splitting
- **Index optimization** — Hierarchical indexes, metadata enrichment
- **Query transformation** — Retrieval से पहले queries को rewrite, expand या decompose करना
- **Data enrichment** — Chunks में metadata (dates, categories, summaries) जोड़ना

### Retrieval Optimization
- **Fine-tuned embeddings** — बेहतर relevance के लिए domain-specific embedding models
- **Hybrid search** — ज़्यादा recall के लिए vector search + keyword search (BM25) को जोड़ना
- **Multi-query retrieval** — Query के कई variants बनाना और हर एक के लिए retrieve करना

### Post-Retrieval Optimization
- **Re-ranking** — Cross-encoder model से retrieved chunks को असली relevance के आधार पर दोबारा score करना
- **Compression** — Context window limits में फ़िट करने के लिए retrieved content को summarize या filter करना
- **Deduplication** — Prompt बनाने से पहले redundant chunks हटाना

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

सबसे flexible paradigm। यह RAG को **आपस में बदले जा सकने वाले modules** का एक set मानता है, जिन्हें हर task के हिसाब से फिर से व्यवस्थित किया जा सकता है।

### Modules
| Module | काम |
|--------|----------|
| **Search** | अलग-अलग sources में traditional या semantic search |
| **Memory** | Conversation history और long-term context |
| **Fusion** | कई retrieval signals के results को जोड़ता है |
| **Routing** | Queries को सबसे उपयुक्त retrieval source की ओर भेजता है |
| **Predict** | पहले से अनुमान लगाता है कि LLM को कौन-सी जानकारी चाहिए होगी |
| **Task Adapter** | Pipeline को specific downstream tasks के लिए customize करता है |

### Modular RAG में इस्तेमाल होने वाली Techniques
- **Hybrid search exploration** — Dense + sparse retrieval को मिलाना
- **Recursive retrieval** — Retrieve करना, फिर शुरुआती results के आधार पर दोबारा retrieve करना
- **Sub-queries** — जटिल सवालों को आसान sub-questions में तोड़ना
- **HyDE (Hypothetical Document Embeddings)** — एक काल्पनिक answer generate करना, उसे embed करना और उसी से retrieval करना
- **StepBack-prompt** — Retrieve करने से पहले query को एक ऊँचे (abstract) स्तर पर ले जाना

---

## 4. Agentic RAG

Fixed pipeline की जगह, एक **AI agent** तय करता है कि कब और कैसे retrieve करना है।

### यह कैसे अलग है
- **Classic RAG**: Fixed sequence — हमेशा search, हमेशा retrieve, हमेशा generate
- **Agentic RAG**: Agent query के बारे में **reason** करता है, **तय** करता है कि कौन-से tools call करने हैं, intermediate results को **evaluate** करता है, और तब तक **iterate** करता है जब तक उसके पास पर्याप्त context न हो जाए

### ReAct Pattern (Reason + Act)
```mermaid
flowchart TD
    u1["User Query"] --> r1["Reason (Plan)"]
    r1 --> a1["Act (Search, API, SQL...)"]
    a1 --> e1["Evaluate Results"]
    e1 -->|Not enough? Loop back| r1
    e1 -->|Sufficient| g1["Generate Response"]
```

### Agentic RAG कब इस्तेमाल करें (Microsoft)
- कई sources में multi-step reasoning
- Runtime पर dynamic source selection
- Query decomposition (complex → sub-queries)
- Iterative refinement (जब पहला retrieval pass काफ़ी न हो)
- एक ही workflow में action और retrieval

### Tradeoffs
| पहलू | Classic RAG | Agentic RAG |
|--------|------------|-------------|
| Latency | ~2-3 seconds | ~8-15 seconds (3-5 tool calls) |
| लागत | कम (single retrieval) | ज़्यादा (कई model calls) |
| जटिलता | सरल pipeline | Guardrails और monitoring चाहिए |
| Accuracy | सरल queries के लिए अच्छा | जटिल, multi-step queries के लिए बेहतर |

---

## 5. GraphRAG

Retrieval के लिए vector databases की जगह (या उनके साथ) **knowledge graphs** का इस्तेमाल करता है।

### यह कैसे काम करता है
1. Documents से entities और relationships निकालना
2. Knowledge graph बनाना (nodes = entities, edges = relationships)
3. Structured context के लिए graph को query करना
4. Graph context को vector retrieval results के साथ जोड़ना
5. Response generate करना

### कब इस्तेमाल करें
- Data में जटिल relationships हों (organizational hierarchies, supply chains)
- Queries कई documents में फैली हों और जानकारी को आपस में जोड़ना ज़रूरी हो
- सिर्फ़ text similarity नहीं, बल्कि entity relationships समझनी हों
- विविध statistical data, historical data, quantitative queries

### Tools
- Microsoft GraphRAG (open-source)
- Neo4j + LangChain integration
- Amazon Neptune

---

## 6. Multimodal RAG

RAG को text से आगे बढ़ाकर **images, tables, audio और video** को process करने लायक बनाता है।

### Architecture (IBM)
हर modality के लिए अलग encoders इस्तेमाल करता है:
- Images के लिए **CNNs**
- Text के लिए **Transformers**
- Audio के लिए **wav2vec**
- Video frames के लिए **Video encoders**

सभी modalities को unified retrieval के लिए एक shared vector space में embed किया जाता है।

### Tools
- IBM watsonx (multimodal RAG support)
- Azure Content Understanding (documents, images, video, audio में unified chunking)
- Google Cloud multimodal embeddings

---

## तुलना तालिका

| प्रकार | जटिलता | किसके लिए सबसे अच्छा | मुख्य विशेषता |
|------|-----------|----------|-------------|
| **Naive RAG** | कम | सरल Q&A, prototypes | Basic retrieve-and-generate |
| **Advanced RAG** | मध्यम | Production systems | Pre/post-retrieval optimization |
| **Modular RAG** | ज़्यादा | जटिल, विविध tasks | आपस में बदले जा सकने वाले modules |
| **Agentic RAG** | ज़्यादा | Multi-step reasoning | Agent retrieval strategy तय करता है |
| **GraphRAG** | ज़्यादा | Relationships से भरा data | Knowledge graph retrieval |
| **Multimodal RAG** | ज़्यादा | Mixed media (text + images + audio) | Cross-modal embedding |

---

*स्रोत: Prompting Guide, Microsoft, IBM, Salesforce*
