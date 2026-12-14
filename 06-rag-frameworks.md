# RAG Frameworks

Frameworks that simplify building RAG pipelines — from document ingestion to retrieval to generation.

---

## 1. LangChain / LangGraph

**Stars:** ~125K GitHub | **Language:** Python, JavaScript

### Architecture
Modular component-chaining with pipe operator (`|`) for composing chains. LangGraph adds graph-based workflows with typed nodes, conditional edges, and state management.

### Key Features
- 80+ document loaders, 25+ embedding methods
- Conversation memory and context retention
- Massive integration ecosystem (vector stores, retrievers, agents)
- LangGraph: multi-branch workflows, retries, cycles, parallel execution

### RAG Code Example
```python
from langchain.chains import RetrievalQA
from langchain.vectorstores import Chroma
from langchain.embeddings import OpenAIEmbeddings

vectorstore = Chroma.from_documents(docs, OpenAIEmbeddings())
qa = RetrievalQA.from_chain_type(llm=llm, retriever=vectorstore.as_retriever())
result = qa.invoke("What is RAG?")
```

### Best For
Complex agent systems where RAG is one component of a larger workflow needing stateful orchestration, tool use, memory, and multi-agent coordination.

### Tradeoffs
- Higher token consumption (~2.4K avg per query)
- Greater orchestration overhead (~10-14ms)
- Steeper learning curve

---

## 2. LlamaIndex

**Stars:** ~46.5K GitHub | **Language:** Python, TypeScript

### Architecture
Imperative procedural pipeline: data ingestion (160+ connectors via LlamaHub) → indexing → querying → postprocessing → response synthesis.

### Key Features
- 160+ data connectors (S3, Notion, Slack, Confluence, etc.)
- Hierarchical chunking and auto-merging retrieval
- Sub-question decomposition for complex queries
- ~35% retrieval accuracy improvement in 2025

### RAG Code Example
```python
from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

documents = SimpleDirectoryReader("data").load_data()
index = VectorStoreIndex.from_documents(documents)
query_engine = index.as_query_engine()
response = query_engine.query("What is RAG?")
```

### Best For
Document-heavy applications where retrieval quality is paramount — internal knowledge bases, enterprise reference systems.

### Tradeoffs
- 30-40% less code than LangChain for basic RAG
- Low overhead (~6ms, ~1.6K tokens per query)
- Less suitable for complex multi-step agent workflows

---

## 3. Haystack (deepset)

**Stars:** ~25K GitHub | **Language:** Python

### Architecture
Pipeline-centric DAG model with decorated components (`@component`) having explicit input/output contracts.

### Key Features
- Hybrid retrieval (BM25 + dense) built in
- Cross-encoder re-ranking
- Built-in evaluation nodes
- Router component for dynamic decision-making
- First-class observability and tracing

### RAG Code Example
```python
from haystack import Pipeline
from haystack.components.retrievers.in_memory import InMemoryBM25Retriever
from haystack.components.generators import OpenAIGenerator
from haystack.components.builders import PromptBuilder

pipeline = Pipeline()
pipeline.add_component("retriever", InMemoryBM25Retriever(document_store=store))
pipeline.add_component("prompt", PromptBuilder(template=template))
pipeline.add_component("generator", OpenAIGenerator())
pipeline.connect("retriever", "prompt")
pipeline.connect("prompt", "generator")
result = pipeline.run({"retriever": {"query": "What is RAG?"}})
```

### Best For
Production RAG demanding testability, fine-grained control, and auditability.

### Tradeoffs
- Lowest token usage (~1.57K avg)
- Smaller ecosystem than LangChain
- More explicit wiring required

---

## 4. Semantic Kernel (Microsoft)

**Stars:** ~27.7K GitHub | **Language:** C# (.NET), Python

### Architecture
Central `Kernel` class with attribute-driven plugin system (`[KernelFunction]`). Built on .NET dependency injection patterns.

### Key Features
- Native vector store abstractions (Azure AI Search, Qdrant, Chroma)
- `TextSearchProvider` for automatic document retrieval in agent threads
- Multi-agent orchestration (sequential, concurrent, handoff)
- OpenTelemetry integration
- First-party Azure integration

### RAG Code Example (C#)
```csharp
var kernel = Kernel.CreateBuilder()
    .AddAzureOpenAIChatCompletion(deploymentName, endpoint, apiKey)
    .Build();

kernel.ImportPluginFromType<SearchPlugin>();
var agent = new ChatCompletionAgent {
    Name = "RAGAssistant",
    Instructions = "Answer using retrieved documents.",
    Kernel = kernel
};
```

### Best For
.NET/Azure enterprise teams needing multi-provider abstraction with Microsoft cloud integration.

---

## 5. RAGFlow (Open-Source)

**Stars:** ~70K GitHub | **Language:** Python

### Architecture
All-in-one open-source RAG engine — ingestion through retrieval through agent orchestration in a single product.

### Key Features
- Built-in ETL for AI data (multi-format ingestion)
- High-precision hybrid search (vector + BM25 + tensor + re-ranking)
- Visual agent workflow builder with MCP support
- Pre-built industry solutions (legal, finance, manufacturing)

### Best For
Teams wanting a complete RAG platform without assembling separate tools.

### Pricing
Free tier (5 apps, 0.1GB). Starter $29/mo. Pro $129/mo. Enterprise custom.

---

## 6. Dify (Open-Source)

**Stars:** ~114K GitHub | **Language:** Python

### Architecture
Visual workflow builder for RAG and AI applications. No-code/low-code.

### Best For
Fastest prototyping, non-technical users building RAG workflows.

---

## Benchmark Comparison (100 standardized queries)

| Framework | Avg Tokens/Query | Framework Overhead | Accuracy |
|-----------|-----------------|-------------------|----------|
| **Haystack** | ~1.57K | ~5.9ms | 100% |
| **LlamaIndex** | ~1.60K | ~6.0ms | 100% |
| **DSPy** | ~2.03K | ~3.5ms | 100% |
| **LangGraph** | ~2.03K | ~14.0ms | 100% |
| **LangChain** | ~2.40K | ~10.0ms | 100% |

---

## Decision Matrix

| Need | Best Pick |
|------|-----------|
| Simple document Q&A, fast setup | LlamaIndex |
| Complex agent + RAG workflows | LangChain / LangGraph |
| Production RAG with auditability | Haystack |
| .NET / Azure enterprise stack | Semantic Kernel |
| Visual workflows, no-code | Dify or RAGFlow |
| Minimal code, auto-prompt tuning | DSPy |
| All-in-one platform | RAGFlow |

### Common Production Pattern
**LlamaIndex for indexing/retrieval + LangChain/LangGraph for orchestration** — combines LlamaIndex's retrieval quality with LangChain's agent and workflow capabilities.

---

*Sources: AIMultiple, Sider, DevLeader, IBM, Reintech, AlphaCorp, LangCopilot*
