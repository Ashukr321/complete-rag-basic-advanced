# एडवांस्ड RAG तकनीकें

ये तकनीकें basic retrieve-and-generate से आगे जाती हैं, ताकि accuracy बढ़े, hallucination कम हो और complex queries ठीक से handle हो सकें।

---

## 1. HyDE (Hypothetical Document Embeddings)

**समस्या:** छोटी user queries से retrieval के लिए कमज़ोर embeddings बनती हैं — उनमें वह vocabulary और context नहीं होता जो खोजे जा रहे documents में होता है।

**यह कैसे काम करता है:**
1. LLM query का एक hypothetical (काल्पनिक) answer generate करता है
2. Original query की जगह इस hypothetical answer का embedding बनाया जाता है
3. यह embedding vector database में search करता है
4. Hypothetical answer से match करने वाले असली documents retrieve होते हैं

```mermaid
flowchart TD
    a1["User: #quot;What causes hallucination in LLMs?#quot;"] --> a2["LLM generates hypothetical answer"]
    a2 --> a3["#quot;Hallucination in LLMs occurs when the model generates<br/>plausible but factually incorrect information...#quot;"]
    a3 --> a4["Embed this hypothetical answer"]
    a4 --> a5["Search vector DB with this embedding"]
    a5 --> a6["Retrieve real matching documents"]
```

**Performance:** nDCG@10 में 61.3, जबकि baseline 44.5 (DL-19)। Precision में 42% तक सुधार।

**Tradeoff:** हर query पर एक extra LLM call लगता है (~25-60% latency बढ़ती है)। अगर hypothetical answer गलत हो तो results biased हो सकते हैं।

**किसके लिए बेहतर:** Technical corpora पर छोटी या अधूरी (underspecified) queries के लिए।

---

## 2. RAPTOR (Recursive Abstractive Processing for Tree-Organized Retrieval)

**समस्या:** Standard flat retrieval उन high-level themes को miss कर देता है जो कई chunks में फैली होती हैं।

**यह कैसे काम करता है:**
1. सभी text chunks का embedding बनाएँ
2. मिलते-जुलते chunks को cluster करें
3. हर cluster को summarize करके एक higher-level node बनाएँ
4. दोहराएँ: summaries को cluster करें → summarize करें → tree के levels बनाएँ
5. Query के समय, tree के कई levels से एक साथ retrieve करें

```mermaid
flowchart TD
    l3["Level 3: Full Document Summary"] --> l2a["Level 2: Section Summary A"]
    l3 --> l2b["Level 2: Section Summary B"]
    l2a --> c1["Level 1: Chunk 1"]
    l2a --> c2["Level 1: Chunk 2"]
    l2b --> c3["Level 1: Chunk 3"]
    l2b --> c4["Level 1: Chunk 4"]
```

**Performance:** GPT-4 के साथ QuALITY benchmark पर +20% absolute accuracy।

**किसके लिए बेहतर:** लंबे documents जिनमें अलग-अलग sections के पार reasoning करनी पड़ती है।

---

## 3. Self-RAG (ICLR 2024 Oral — Top 1%)

**समस्या:** Standard RAG हमेशा retrieve करता है, ज़रूरत न हो तब भी, और अपने output को खुद verify नहीं कर सकता।

**यह कैसे काम करता है:** LLM को fine-tune किया जाता है ताकि वह generation के समय **reflection tokens** emit करे:

| Token | यह क्या पूछता है |
|-------|-----------------|
| **IsREL** | क्या इस query के लिए retrieval ज़रूरी है? |
| **IsSUP** | क्या generated output retrieved passages से supported है? |
| **IsUSE** | क्या output user के लिए सच में useful है? |

Model ज़रूरत के हिसाब से तय करता है कि retrieve करना है या नहीं, और output देने से पहले ही unsupported claims पकड़ लेता है।

**Performance:** Open-domain QA पर standard RAG और Llama2 से काफ़ी बेहतर।

**किसके लिए बेहतर:** ऐसी applications जिन्हें self-verification के साथ high factual accuracy चाहिए।

---

## 4. CRAG (Corrective Retrieval Augmented Generation)

**समस्या:** Retrieved documents irrelevant या misleading हो सकते हैं, जिससे hallucinated answers आते हैं।

**यह कैसे काम करता है:**
1. Documents को सामान्य तरीके से retrieve करें
2. एक lightweight **evaluator** हर document की relevance को grade करता है
3. अगर confidence high है → generation की ओर बढ़ें
4. अगर confidence low है → बेहतर context के लिए **web search** पर fall back करें
5. Fine-grained relevance scoring के लिए documents को "knowledge strips" में तोड़ा जाता है

```
Retrieved Docs → Evaluator → [Confident] → Generate
                           → [Not Confident] → Web Search → Generate
```

**Performance:** 4 datasets (short- और long-form) पर काफ़ी सुधार।

**किसके लिए बेहतर:** High-stakes domains (legal, medical, compliance) जहाँ गलत answer के गंभीर नतीजे होते हैं।

---

## 5. GraphRAG (Microsoft)

**समस्या:** Standard vector search entities के बीच के relationships miss कर देता है और "सभी documents में top themes क्या हैं?" जैसे holistic सवालों का जवाब नहीं दे पाता।

**यह कैसे काम करता है:**
1. LLM documents से entities और relationships extract करता है
2. एक knowledge graph बनाता है (nodes = entities, edges = relationships)
3. Community detection के लिए **Leiden algorithm** लगाता है
4. हर community के लिए hierarchical summaries generate करता है
5. दो query modes:
   - **Local Search:** Entity पर focus, graph edges को follow करता है
   - **Global Search:** पूरे dataset वाले सवालों के लिए map-reduce के ज़रिए community summaries का इस्तेमाल करता है

**Performance:** Global queries पर alternatives की तुलना में 26-97% कम tokens। Comprehensiveness में naive RAG से बेहतर (~70-80% win rate)।

**Stars:** July 2024 से GitHub पर 20K+।

**किसके लिए बेहतर:** Complex relationships वाला data, multi-document reasoning, holistic queries।

---

## 6. Contextual Retrieval (Anthropic, 2024)

**समस्या:** Parent document से अलग होने पर chunks अपना context खो देते हैं।

**यह कैसे काम करता है:** Embedding से पहले, एक LLM हर chunk की शुरुआत में 1-2 वाक्य का context summary जोड़ देता है, जो बताता है कि यह chunk document में कहाँ fit होता है।

**पहले:**
```
"The company reported $5.2B in revenue..."
```

**बाद में:**
```
"[From Acme Corp's 2024 Q3 earnings report, Revenue section]
The company reported $5.2B in revenue..."
```

**Performance:** Reranking के साथ मिलाने पर 67% कम retrieval failures (5.7% → 1.9%)।

**Cost:** Prompt caching से indexing cost ~80% कम हो जाती है।

---

## 7. RAG Fusion (Multi-Query)

**समस्या:** Vocabulary mismatch की वजह से एक अकेली query relevant documents miss कर सकती है।

**यह कैसे काम करता है:**
1. LLM original query के कई reformulations (अलग-अलग रूप) generate करता है
2. हर variant अपना अलग retrieval चलाता है
3. Results को **Reciprocal Rank Fusion (RRF)** से merge किया जाता है

```mermaid
flowchart TD
    q0["Original: #quot;How does RAG reduce hallucination?#quot;"]
    q0 --> q1["#quot;What techniques does RAG use to ground LLM responses?#quot;"]
    q0 --> q2["#quot;How does retrieval augmentation prevent AI making things up?#quot;"]
    q0 --> q3["#quot;RAG methods for improving factual accuracy#quot;"]
    q1 & q2 & q3 -->|Each| r1["Retrieve"]
    r1 --> r2["Merge via RRF"] --> r3["Top-K results"]
```

**किसके लिए बेहतर:** Ambiguous या broad queries, जहाँ documents miss होना acceptable नहीं है।

---

## 8. Adaptive RAG (NAACL 2024)

**समस्या:** हर query को एक जैसी retrieval depth की ज़रूरत नहीं होती।

**यह कैसे काम करता है:** एक छोटा classifier queries को सही pipeline की ओर route करता है:

| Query की Complexity | Pipeline |
|-----------------|----------|
| Simple (factual, जानी-मानी) | सीधा LLM answer, कोई retrieval नहीं |
| Moderate | Single-step retrieval |
| Complex (multi-hop, analytical) | Multi-step iterative retrieval |

**किसके लिए बेहतर:** Mixed-complexity workloads, जहाँ आप cost और accuracy के बीच balance चाहते हैं।

---

## 9. Sentence Window / Parent-Child Chunking

**समस्या:** छोटे chunks retrieval के लिए precise होते हैं, लेकिन generation के लिए उनमें context कम होता है।

**यह कैसे काम करता है:**
- Precise retrieval के लिए छोटे chunks (128-256 tokens) को **index** करें
- LLM को context के रूप में बड़ा parent chunk (512-1024 tokens) **return** करें

2025-2026 में यही **de facto production pattern** है।

**Performance:** ARAGOG evaluation में retrieval precision के लिए #1 rank।

---

## 10. Hybrid Search + Reranking

**समस्या:** सिर्फ़ vector search exact keywords miss कर देता है; सिर्फ़ keyword search semantics miss कर देता है।

**यह कैसे काम करता है:**
1. BM25 (keyword) और dense vector search को parallel में चलाएँ
2. Reciprocal Rank Fusion (RRF) से merge करें
3. Cross-encoder reranker top-50 candidates को फिर से score करता है
4. Top 5-10 को LLM को भेजा जाता है

**Performance:** Financial docs पर Hybrid + Cohere Rerank = सिर्फ़ dense search से 39% बेहतर।

> "अगर आपका RAG system सिर्फ़ vector search इस्तेमाल करता है, तो BM25 जोड़ना सबसे ज़्यादा असर वाला retrieval upgrade है जो आप कर सकते हैं।"

---

## तकनीकों का सारांश

| तकनीक | क्या समस्या हल करती है | Performance Gain | Cost |
|-----------|---------------|-----------------|------|
| **HyDE** | कमज़ोर query embeddings | +38% nDCG | +1 LLM call/query |
| **RAPTOR** | Cross-section reasoning | +20% accuracy | Indexing overhead |
| **Self-RAG** | गैर-ज़रूरी retrieval, unverified output | काफ़ी ज़्यादा | Fine-tuning ज़रूरी |
| **CRAG** | Irrelevant retrieval | 4 datasets पर काफ़ी ज़्यादा | +1 evaluator |
| **GraphRAG** | Missing relationships, holistic queries | 26-97% कम tokens | Graph construction |
| **Contextual Retrieval** | Chunk का खोया हुआ context | 67% कम failures | Indexing पर +LLM |
| **RAG Fusion** | Query vocabulary mismatch | ज़्यादा व्यापक coverage | +N retrievals |
| **Adaptive RAG** | Simple queries के लिए over-retrieval | Cost की बचत | Classifier training |
| **Parent-Child** | Precision और context का tradeoff | #1 retrieval precision | Dual indexing |
| **Hybrid + Rerank** | Keyword/semantic gap | Financial docs पर +39% | +BM25 + reranker |

---

## सुझाया गया Production Stack

```mermaid
flowchart TD
    a0["Query"] --> a1["Adaptive Router"]
    a1 -->|Simple| b1["Direct LLM"]
    a1 -->|Standard| c1["Hybrid Search (BM25 + Dense)"] --> c2["RRF"] --> c3["Reranker"] --> c4["LLM"]
    a1 -->|Complex| d1["Multi-Query + HyDE"] --> d2["Hybrid Search"] --> d3["Reranker"] --> d4["LLM"]
```

साथ में, indexing के समय parent-child chunking और contextual retrieval लागू किए जाते हैं।

---

*स्रोत: Atlan, Microsoft Research, Anthropic, Prompting Guide, Machine Learning Mastery, Meilisearch*
