# How RAG Works

## The Two Phases

RAG operates in two major phases: **Build Time** (offline preparation) and **Runtime** (live query handling).

---

## Phase 1: Build Time (Data Preparation)

Before any user query is answered, the knowledge base must be prepared.

### Step 1: Data Collection

Gather external data sources — anything outside the LLM's training data:
- Documents (PDFs, Word, PowerPoint)
- Websites and web pages
- Databases (SQL, NoSQL)
- APIs and live feeds
- Audio, video, images (for multimodal RAG)
- Internal wikis, Confluence, SharePoint

### Step 2: Document Processing & Chunking

Large documents are broken into smaller, manageable pieces called **chunks**.

```mermaid
flowchart TD
    a1["Original Document (50 pages)"] --> a2["Chunking Strategies<br/>• Fixed-size (e.g., 512 tokens)<br/>• Sentence-based<br/>• Semantic (by meaning)<br/>• Recursive (split → split again)<br/>• Document-aware (respect headers, sections)"]
    a2 --> a3["[Chunk 1] [Chunk 2] [Chunk 3] ... [Chunk N]"]
```

**Why chunking matters:** Oversized chunks become too general for precise retrieval. Undersized chunks lose semantic coherency. Chunk size is a critical hyperparameter.

### Step 3: Embedding Generation

Each chunk is converted into a **vector embedding** — a numerical representation in high-dimensional space that captures its semantic meaning.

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

Embeddings are stored in a **vector database** optimized for fast similarity search:
- Pinecone, Weaviate, Qdrant, Milvus
- ChromaDB (lightweight/prototyping)
- FAISS (library, not a database)
- pgvector (PostgreSQL extension)

```mermaid
flowchart TD
    subgraph db["Vector Database"]
        b1["[Chunk 1 embedding] + metadata"] ~~~ b2["[Chunk 2 embedding] + metadata"] ~~~ b3["[Chunk 3 embedding] + metadata"] ~~~ b4["..."] ~~~ b5["[Chunk N embedding] + metadata"]
    end
```

---

## Phase 2: Runtime (Query Processing)

When a user submits a query, the RAG pipeline executes in real-time.

### Step 1: Query Embedding

The user's query is converted into a vector using the **same embedding model** used during indexing.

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

The query vector is compared against all stored vectors using similarity search (cosine similarity, dot product, or L2 distance). The **top-K** most relevant chunks are returned.

```mermaid
flowchart TD
    c1["Query Vector"] -->|compare| c2["Vector Database"]
    c2 --> c3["Top-K Relevant Chunks"]
    c3 --> c4["Chunk 47 (score: 0.94)"]
    c3 --> c5["Chunk 12 (score: 0.89)"]
    c3 --> c6["Chunk 83 (score: 0.85)"]
```

### Step 3: Augmentation (Prompt Construction)

The retrieved chunks are combined with the original query into an **augmented prompt**:

```mermaid
flowchart TD
    subgraph p["Augmented Prompt"]
        d1["System: You are a helpful assistant.<br/>Answer based ONLY on the provided context."] ~~~ d2["Context:<br/>[Retrieved Chunk 47]<br/>[Retrieved Chunk 12]<br/>[Retrieved Chunk 83]"] ~~~ d3["Question: What is our vacation policy?"]
    end
```

### Step 4: Generation

The LLM receives the augmented prompt and generates a response **grounded in the retrieved context**.

### Step 5: Response Delivery

The generated response is returned to the user, optionally with **citations** pointing back to the source documents.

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

## Four Primary Components (IBM Architecture)

| Component | Role | Examples |
|-----------|------|---------|
| **Knowledge Base** | External data repository | PDFs, databases, websites, APIs |
| **Retriever** | Searches knowledge base using semantic vector search | Dense retriever, BM25, hybrid |
| **Integration Layer** | Coordinates prompt engineering and system flow | LangChain, LlamaIndex, Semantic Kernel |
| **Generator** | Pretrained LLM that produces the final output | GPT-4, Claude, Llama, Gemini |

Additional optional components:
- **Ranker/Re-ranker** — Scores and re-orders retrieved chunks by relevance
- **Output Handler** — Formats the response, adds citations

---

## Microsoft's RAG Application Flow

Microsoft describes the runtime flow in Azure as:

1. User issues a query via application UI
2. Application calls an **orchestrator** (Semantic Kernel, LangChain, or Azure AI Agent Service)
3. Orchestrator determines which search to run on **Azure AI Search** and issues the query
4. Orchestrator packages top-N results, combines with query as context, sends augmented prompt to LLM
5. Orchestrator returns the response to the application

---

*Sources: IBM, AWS, Microsoft, Google Cloud, Prompting Guide*
