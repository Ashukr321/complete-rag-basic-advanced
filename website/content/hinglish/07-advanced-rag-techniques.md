# Advanced RAG Techniques

Yeh woh techniques hain jo basic retrieve-and-generate se aage jaati hain, taaki accuracy improve ho, hallucination kam ho, aur complex queries ko achhe se handle kiya ja sake.

---

## 1. HyDE (Hypothetical Document Embeddings)

**Problem:** Chhoti user queries se retrieval ke liye weak embeddings bante hain — unmein un documents jaisi vocabulary aur context nahi hota jinhe hum search kar rahe hain.

**Kaise kaam karta hai:**
1. LLM query ka ek hypothetical answer generate karta hai
2. Original query ki jagah is hypothetical answer ka embedding banaya jaata hai
3. Yeh embedding vector database mein search karta hai
4. Hypothetical answer se match karne wale real documents retrieve hote hain

```mermaid
flowchart TD
    a1["User: #quot;What causes hallucination in LLMs?#quot;"] --> a2["LLM generates hypothetical answer"]
    a2 --> a3["#quot;Hallucination in LLMs occurs when the model generates<br/>plausible but factually incorrect information...#quot;"]
    a3 --> a4["Embed this hypothetical answer"]
    a4 --> a5["Search vector DB with this embedding"]
    a5 --> a6["Retrieve real matching documents"]
```

**Performance:** nDCG@10 61.3 hai, jabki baseline 44.5 hai (DL-19). Precision mein 42% tak improvement.

**Tradeoff:** Har query par ek extra LLM call lagti hai (~25-60% latency badh jaati hai). Agar hypothetical answer galat ho to results biased ho sakte hain.

**Best for:** Technical corpora par chhoti ya kam detail wali queries ke liye.

---

## 2. RAPTOR (Recursive Abstractive Processing for Tree-Organized Retrieval)

**Problem:** Standard flat retrieval un high-level themes ko miss kar deta hai jo multiple chunks mein phaile hote hain.

**Kaise kaam karta hai:**
1. Saare text chunks ka embedding banao
2. Similar chunks ko ek saath cluster karo
3. Har cluster ko summarize karke ek higher-level node banao
4. Repeat karo: summaries ko cluster karo → summarize karo → tree levels banao
5. Query time par ek saath multiple tree levels se retrieve karo

```mermaid
flowchart TD
    l3["Level 3: Full Document Summary"] --> l2a["Level 2: Section Summary A"]
    l3 --> l2b["Level 2: Section Summary B"]
    l2a --> c1["Level 1: Chunk 1"]
    l2a --> c2["Level 1: Chunk 2"]
    l2b --> c3["Level 1: Chunk 3"]
    l2b --> c4["Level 1: Chunk 4"]
```

**Performance:** GPT-4 ke saath QuALITY benchmark par +20% absolute accuracy.

**Best for:** Lambe documents jahan alag-alag sections ke beech reasoning karni padti hai.

---

## 3. Self-RAG (ICLR 2024 Oral — Top 1%)

**Problem:** Standard RAG hamesha retrieve karta hai, chahe zarurat ho ya na ho, aur apne outputs ko khud verify nahi kar sakta.

**Kaise kaam karta hai:** LLM ko fine-tune kiya jaata hai taaki woh generation ke time **reflection tokens** emit kare:

| Token | Yeh Kya Poochta Hai |
|-------|-----------------|
| **IsREL** | Kya is query ke liye retrieval ki zarurat hai? |
| **IsSUP** | Kya generated output retrieved passages se supported hai? |
| **IsUSE** | Kya output sach mein user ke liye useful hai? |

Model on-demand decide karta hai ki retrieve karna hai ya nahi, aur unsupported claims ko output karne se pehle hi pakad leta hai.

**Performance:** Open-domain QA par standard RAG aur Llama2 se kaafi behtar perform karta hai.

**Best for:** Aisi applications jahan self-verification ke saath high factual accuracy chahiye.

---

## 4. CRAG (Corrective Retrieval Augmented Generation)

**Problem:** Retrieved documents irrelevant ya misleading ho sakte hain, jisse hallucinated answers aate hain.

**Kaise kaam karta hai:**
1. Documents ko normally retrieve karo
2. Ek lightweight **evaluator** har document ki relevance ko grade karta hai
3. Agar confidence high hai → generation ke saath aage badho
4. Agar confidence low hai → better context ke liye **web search** par fall back karo
5. Fine-grained relevance scoring ke liye documents ko "knowledge strips" mein todta hai

```
Retrieved Docs → Evaluator → [Confident] → Generate
                           → [Not Confident] → Web Search → Generate
```

**Performance:** 4 datasets (short- aur long-form) par significant improvement.

**Best for:** High-stakes domains (legal, medical, compliance) jahan galat answers ke serious consequences hote hain.

---

## 5. GraphRAG (Microsoft)

**Problem:** Standard vector search entities ke beech ke relationships ko miss kar deta hai aur "Saare documents mein top themes kya hain?" jaise holistic questions ka answer nahi de pata.

**Kaise kaam karta hai:**
1. LLM documents se entities aur relationships extract karta hai
2. Ek knowledge graph banata hai (nodes = entities, edges = relationships)
3. Community detection ke liye **Leiden algorithm** apply karta hai
4. Har community ke liye hierarchical summaries generate karta hai
5. Do query modes:
   - **Local Search:** Entity-focused, graph edges ko follow karta hai
   - **Global Search:** Poore dataset wale questions ke liye map-reduce ke through community summaries use karta hai

**Performance:** Global queries par alternatives ke comparison mein 26-97% kam tokens. Comprehensiveness mein naive RAG se behtar (~70-80% win rate).

**Stars:** July 2024 se GitHub par 20K+.

**Best for:** Complex relationships wala data, multi-document reasoning, holistic queries.

---

## 6. Contextual Retrieval (Anthropic, 2024)

**Problem:** Jab chunks apne parent document se alag hote hain to unka context kho jaata hai.

**Kaise kaam karta hai:** Embedding se pehle, ek LLM har chunk ke shuru mein 1-2 sentence ka context summary jod deta hai jo batata hai ki yeh chunk document mein kahan fit hota hai.

**Pehle:**
```
"The company reported $5.2B in revenue..."
```

**Baad mein:**
```
"[From Acme Corp's 2024 Q3 earnings report, Revenue section]
The company reported $5.2B in revenue..."
```

**Performance:** Reranking ke saath combine karne par 67% kam retrieval failures (5.7% → 1.9%).

**Cost:** Prompt caching se indexing cost ~80% kam ho jaati hai.

---

## 7. RAG Fusion (Multi-Query)

**Problem:** Vocabulary mismatch ki wajah se ek single query relevant documents miss kar sakti hai.

**Kaise kaam karta hai:**
1. LLM original query ke multiple reformulations generate karta hai
2. Har variant apna khud ka retrieval run karta hai
3. Results ko **Reciprocal Rank Fusion (RRF)** se merge kiya jaata hai

```mermaid
flowchart TD
    q0["Original: #quot;How does RAG reduce hallucination?#quot;"]
    q0 --> q1["#quot;What techniques does RAG use to ground LLM responses?#quot;"]
    q0 --> q2["#quot;How does retrieval augmentation prevent AI making things up?#quot;"]
    q0 --> q3["#quot;RAG methods for improving factual accuracy#quot;"]
    q1 & q2 & q3 -->|Each| r1["Retrieve"]
    r1 --> r2["Merge via RRF"] --> r3["Top-K results"]
```

**Best for:** Ambiguous ya broad queries jahan documents miss hona acceptable nahi hai.

---

## 8. Adaptive RAG (NAACL 2024)

**Problem:** Har query ko same retrieval depth ki zarurat nahi hoti.

**Kaise kaam karta hai:** Ek chhota classifier queries ko sahi pipeline par route karta hai:

| Query Complexity | Pipeline |
|-----------------|----------|
| Simple (factual, well-known) | Seedha LLM answer, koi retrieval nahi |
| Moderate | Single-step retrieval |
| Complex (multi-hop, analytical) | Multi-step iterative retrieval |

**Best for:** Mixed-complexity workloads jahan aap cost aur accuracy ko balance karna chahte ho.

---

## 9. Sentence Window / Parent-Child Chunking

**Problem:** Chhote chunks retrieval ke liye precise hote hain, lekin generation ke liye unmein context kam hota hai.

**Kaise kaam karta hai:**
- Precise retrieval ke liye chhote chunks (128-256 tokens) ko **index** karo
- LLM ko context ke roop mein bada parent chunk (512-1024 tokens) **return** karo

2025-2026 mein yeh **de facto production pattern** hai.

**Performance:** ARAGOG evaluation mein retrieval precision ke liye #1 rank mila.

---

## 10. Hybrid Search + Reranking

**Problem:** Sirf vector search exact keywords miss kar deta hai; sirf keyword search semantics miss kar deta hai.

**Kaise kaam karta hai:**
1. BM25 (keyword) aur dense vector search ko parallel mein run karo
2. Reciprocal Rank Fusion (RRF) se merge karo
3. Cross-encoder reranker top-50 candidates ko dobara score karta hai
4. Top 5-10 LLM ko pass kiye jaate hain

**Performance:** Financial docs par Hybrid + Cohere Rerank = dense-only se 39% improvement.

> "Agar aapka RAG system pure vector search use karta hai, to BM25 add karna sabse zyada impact wala retrieval upgrade hai jo aap kar sakte ho."

---

## Techniques Summary

| Technique | Kya Solve Karta Hai | Performance Gain | Cost |
|-----------|---------------|-----------------|------|
| **HyDE** | Weak query embeddings | +38% nDCG | +1 LLM call/query |
| **RAPTOR** | Cross-section reasoning | +20% accuracy | Indexing overhead |
| **Self-RAG** | Bina zarurat retrieval, unverified output | Significant | Fine-tuning zaruri |
| **CRAG** | Irrelevant retrieval | 4 datasets par significant | +1 evaluator |
| **GraphRAG** | Missing relationships, holistic queries | 26-97% kam tokens | Graph construction |
| **Contextual Retrieval** | Chunk ka khoya hua context | 67% kam failures | Indexing par +LLM |
| **RAG Fusion** | Query vocabulary mismatch | Broader coverage | +N retrievals |
| **Adaptive RAG** | Simple queries ke liye over-retrieval | Cost savings | Classifier training |
| **Parent-Child** | Precision-context tradeoff | #1 retrieval precision | Dual indexing |
| **Hybrid + Rerank** | Keyword/semantic gap | Financial docs par +39% | +BM25 + reranker |

---

## Recommended Production Stack

```mermaid
flowchart TD
    a0["Query"] --> a1["Adaptive Router"]
    a1 -->|Simple| b1["Direct LLM"]
    a1 -->|Standard| c1["Hybrid Search (BM25 + Dense)"] --> c2["RRF"] --> c3["Reranker"] --> c4["LLM"]
    a1 -->|Complex| d1["Multi-Query + HyDE"] --> d2["Hybrid Search"] --> d3["Reranker"] --> d4["LLM"]
```

Iske saath indexing time par parent-child chunking aur contextual retrieval apply kiye jaate hain.

---

*Sources: Atlan, Microsoft Research, Anthropic, Prompting Guide, Machine Learning Mastery, Meilisearch*
