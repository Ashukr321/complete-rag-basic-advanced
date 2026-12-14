# RAG Kaise Kaam Karta Hai

## Do Phases

RAG do major phases mein kaam karta hai: **Build Time** (offline preparation) aur **Runtime** (live query handling).

---

## Phase 1: Build Time (Data Preparation)

Kisi bhi user query ka answer dene se pehle, knowledge base ko prepare karna padta hai.

### Step 1: Data Collection

External data sources collect karo — jo bhi LLM ke training data ke bahar hai:
- Documents (PDFs, Word, PowerPoint)
- Websites aur web pages
- Databases (SQL, NoSQL)
- APIs aur live feeds
- Audio, video, images (multimodal RAG ke liye)
- Internal wikis, Confluence, SharePoint

### Step 2: Document Processing & Chunking

Bade documents ko chhote, manageable pieces mein toda jaata hai jinhe **chunks** kehte hain.

```mermaid
flowchart TD
    a1["Original Document (50 pages)"] --> a2["Chunking Strategies<br/>• Fixed-size (e.g., 512 tokens)<br/>• Sentence-based<br/>• Semantic (by meaning)<br/>• Recursive (split → split again)<br/>• Document-aware (respect headers, sections)"]
    a2 --> a3["[Chunk 1] [Chunk 2] [Chunk 3] ... [Chunk N]"]
```

**Chunking kyun important hai:** Bahut bade chunks precise retrieval ke liye zyada general ho jaate hain. Bahut chhote chunks apni semantic coherency kho dete hain. Chunk size ek critical hyperparameter hai.

### Step 3: Embedding Generation

Har chunk ko ek **vector embedding** mein convert kiya jaata hai — high-dimensional space mein ek numerical representation jo uska semantic meaning capture karta hai.

```
"RAG combines retrieval with generation"
        │
        ▼
   Embedding Model
        │
        ▼
[0.023, -0.156, 0.891, ..., 0.445]  (e.g., 1536 dimensions)
```

Common embedding models:
- OpenAI `text-embedding-ada-002` / `text-embedding-3-small`
- Cohere `embed-english-v3.0`
- BAAI `BGE-large-EN`
- Sentence-Transformers (open-source)

### Step 4: Vector Storage

Embeddings ko ek **vector database** mein store kiya jaata hai jo fast similarity search ke liye optimized hota hai:
- Pinecone, Weaviate, Qdrant, Milvus
- ChromaDB (lightweight/prototyping)
- FAISS (library hai, database nahi)
- pgvector (PostgreSQL extension)

```mermaid
flowchart TD
    subgraph db["Vector Database"]
        b1["[Chunk 1 embedding] + metadata"] ~~~ b2["[Chunk 2 embedding] + metadata"] ~~~ b3["[Chunk 3 embedding] + metadata"] ~~~ b4["..."] ~~~ b5["[Chunk N embedding] + metadata"]
    end
```

---

## Phase 2: Runtime (Query Processing)

Jab user ek query submit karta hai, tab RAG pipeline real-time mein execute hoti hai.

### Step 1: Query Embedding

User ki query ko ek vector mein convert kiya jaata hai, usi **same embedding model** se jo indexing ke time use hua tha.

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

Query vector ko similarity search (cosine similarity, dot product, ya L2 distance) ke through saare stored vectors se compare kiya jaata hai. Sabse relevant **top-K** chunks return hote hain.

```mermaid
flowchart TD
    c1["Query Vector"] -->|compare| c2["Vector Database"]
    c2 --> c3["Top-K Relevant Chunks"]
    c3 --> c4["Chunk 47 (score: 0.94)"]
    c3 --> c5["Chunk 12 (score: 0.89)"]
    c3 --> c6["Chunk 83 (score: 0.85)"]
```

### Step 3: Augmentation (Prompt Construction)

Retrieved chunks ko original query ke saath combine karke ek **augmented prompt** banaya jaata hai:

```mermaid
flowchart TD
    subgraph p["Augmented Prompt"]
        d1["System: You are a helpful assistant.<br/>Answer based ONLY on the provided context."] ~~~ d2["Context:<br/>[Retrieved Chunk 47]<br/>[Retrieved Chunk 12]<br/>[Retrieved Chunk 83]"] ~~~ d3["Question: What is our vacation policy?"]
    end
```

### Step 4: Generation

LLM augmented prompt receive karta hai aur ek response generate karta hai jo **retrieved context mein grounded** hota hai.

### Step 5: Response Delivery

Generated response user ko return kiya jaata hai, optionally source documents ki taraf point karne wale **citations** ke saath.

---

## Complete Architecture Diagram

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

## Chaar Primary Components (IBM Architecture)

| Component | Role | Examples |
|-----------|------|---------|
| **Knowledge Base** | External data repository | PDFs, databases, websites, APIs |
| **Retriever** | Semantic vector search se knowledge base mein search karta hai | Dense retriever, BM25, hybrid |
| **Integration Layer** | Prompt engineering aur system flow ko coordinate karta hai | LangChain, LlamaIndex, Semantic Kernel |
| **Generator** | Pretrained LLM jo final output produce karta hai | GPT-4, Claude, Llama, Gemini |

Additional optional components:
- **Ranker/Re-ranker** — Retrieved chunks ko relevance ke hisaab se score aur re-order karta hai
- **Output Handler** — Response ko format karta hai, citations add karta hai

---

## Microsoft ka RAG Application Flow

Microsoft Azure mein runtime flow ko aise describe karta hai:

1. User application UI ke through ek query bhejta hai
2. Application ek **orchestrator** (Semantic Kernel, LangChain, ya Azure AI Agent Service) ko call karta hai
3. Orchestrator decide karta hai ki **Azure AI Search** par kaunsa search chalana hai aur query issue karta hai
4. Orchestrator top-N results ko package karta hai, unhe query ke saath context ke roop mein combine karta hai, aur augmented prompt LLM ko bhejta hai
5. Orchestrator response ko application ko return karta hai

---

*Sources: IBM, AWS, Microsoft, Google Cloud, Prompting Guide*
