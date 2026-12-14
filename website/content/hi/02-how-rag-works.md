# RAG कैसे काम करता है

## दो Phases

RAG दो मुख्य phases में काम करता है: **Build Time** (offline तैयारी) और **Runtime** (live query handling)।

---

## Phase 1: Build Time (Data की तैयारी)

किसी भी user query का जवाब देने से पहले, knowledge base तैयार करना ज़रूरी है।

### Step 1: Data Collection

External data sources इकट्ठा करें — यानी LLM के training data के बाहर की कोई भी चीज़:
- Documents (PDFs, Word, PowerPoint)
- Websites और web pages
- Databases (SQL, NoSQL)
- APIs और live feeds
- Audio, video, images (multimodal RAG के लिए)
- Internal wikis, Confluence, SharePoint

### Step 2: Document Processing और Chunking

बड़े documents को छोटे, संभालने लायक टुकड़ों में बाँटा जाता है, जिन्हें **chunks** कहते हैं।

```mermaid
flowchart TD
    a1["Original Document (50 pages)"] --> a2["Chunking Strategies<br/>• Fixed-size (e.g., 512 tokens)<br/>• Sentence-based<br/>• Semantic (by meaning)<br/>• Recursive (split → split again)<br/>• Document-aware (respect headers, sections)"]
    a2 --> a3["[Chunk 1] [Chunk 2] [Chunk 3] ... [Chunk N]"]
```

**Chunking क्यों मायने रखती है:** बहुत बड़े chunks इतने general हो जाते हैं कि सटीक retrieval नहीं हो पाता। बहुत छोटे chunks अपना semantic तालमेल (coherency) खो देते हैं। Chunk size एक बेहद अहम hyperparameter है।

### Step 3: Embedding Generation

हर chunk को एक **vector embedding** में बदला जाता है — यह high-dimensional space में एक numerical representation है जो उसके semantic अर्थ को पकड़ता है।

```
"RAG combines retrieval with generation"
        │
        ▼
   Embedding Model
        │
        ▼
[0.023, -0.156, 0.891, ..., 0.445]  (e.g., 1536 dimensions)
```

आम embedding models:
- OpenAI `text-embedding-ada-002` / `text-embedding-3-small`
- Cohere `embed-english-v3.0`
- BAAI `BGE-large-EN`
- Sentence-Transformers (open-source)

### Step 4: Vector Storage

Embeddings को एक **vector database** में store किया जाता है, जो तेज़ similarity search के लिए optimized होता है:
- Pinecone, Weaviate, Qdrant, Milvus
- ChromaDB (हल्का/prototyping के लिए)
- FAISS (library है, database नहीं)
- pgvector (PostgreSQL extension)

```mermaid
flowchart TD
    subgraph db["Vector Database"]
        b1["[Chunk 1 embedding] + metadata"] ~~~ b2["[Chunk 2 embedding] + metadata"] ~~~ b3["[Chunk 3 embedding] + metadata"] ~~~ b4["..."] ~~~ b5["[Chunk N embedding] + metadata"]
    end
```

---

## Phase 2: Runtime (Query Processing)

जब user कोई query भेजता है, तो RAG pipeline real-time में चलती है।

### Step 1: Query Embedding

User की query को उसी **embedding model** से vector में बदला जाता है जो indexing के दौरान इस्तेमाल हुआ था।

```
User: "What is our company's vacation policy?"
        │
        ▼
   Embedding Model (same as build time)
        │
        ▼
[0.045, -0.223, 0.667, ..., 0.312]
```

### Step 2: Retrieval

Query vector की तुलना similarity search (cosine similarity, dot product या L2 distance) के ज़रिए सभी stored vectors से की जाती है। सबसे relevant **top-K** chunks लौटाए जाते हैं।

```mermaid
flowchart TD
    c1["Query Vector"] -->|compare| c2["Vector Database"]
    c2 --> c3["Top-K Relevant Chunks"]
    c3 --> c4["Chunk 47 (score: 0.94)"]
    c3 --> c5["Chunk 12 (score: 0.89)"]
    c3 --> c6["Chunk 83 (score: 0.85)"]
```

### Step 3: Augmentation (Prompt Construction)

Retrieve किए गए chunks को मूल query के साथ जोड़कर एक **augmented prompt** बनाया जाता है:

```mermaid
flowchart TD
    subgraph p["Augmented Prompt"]
        d1["System: You are a helpful assistant.<br/>Answer based ONLY on the provided context."] ~~~ d2["Context:<br/>[Retrieved Chunk 47]<br/>[Retrieved Chunk 12]<br/>[Retrieved Chunk 83]"] ~~~ d3["Question: What is our vacation policy?"]
    end
```

### Step 4: Generation

LLM को augmented prompt मिलता है और वह **retrieved context पर आधारित** response generate करता है।

### Step 5: Response Delivery

Generate हुआ response user को लौटाया जाता है, ज़रूरत हो तो source documents की ओर इशारा करने वाले **citations** के साथ।

---

## पूरा Architecture Diagram

```mermaid
flowchart TD
    subgraph s1["BUILD TIME"]
        e1["Documents"] --> e2["Chunking"] --> e3["Embedding"] --> e4["Vector Store"]
    end
    subgraph s2["RUNTIME"]
        f1["User Query"] --> f2["Query Embedding"] --> f3["Retrieval (Top-K)"]
        f3 --> f4["Augmented Prompt"] --> f5["LLM Generator"] --> f6["Response"]
    end
    e4 --> f3
```

## चार मुख्य Components (IBM Architecture)

| Component | भूमिका | उदाहरण |
|-----------|------|---------|
| **Knowledge Base** | External data repository | PDFs, databases, websites, APIs |
| **Retriever** | Semantic vector search से knowledge base में खोजता है | Dense retriever, BM25, hybrid |
| **Integration Layer** | Prompt engineering और system flow को coordinate करता है | LangChain, LlamaIndex, Semantic Kernel |
| **Generator** | Pretrained LLM जो final output बनाता है | GPT-4, Claude, Llama, Gemini |

अतिरिक्त optional components:
- **Ranker/Re-ranker** — Retrieve किए गए chunks को relevance के हिसाब से score और re-order करता है
- **Output Handler** — Response को format करता है, citations जोड़ता है

---

## Microsoft का RAG Application Flow

Microsoft, Azure में runtime flow को इस तरह बताता है:

1. User application UI के ज़रिए query भेजता है
2. Application एक **orchestrator** (Semantic Kernel, LangChain या Azure AI Agent Service) को call करता है
3. Orchestrator तय करता है कि **Azure AI Search** पर कौन-सी search चलानी है और query भेजता है
4. Orchestrator top-N results को package करता है, उन्हें query के साथ context के रूप में जोड़ता है, और augmented prompt LLM को भेजता है
5. Orchestrator response को application को लौटाता है

---

*स्रोत: IBM, AWS, Microsoft, Google Cloud, Prompting Guide*
