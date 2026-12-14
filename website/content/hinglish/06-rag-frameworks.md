# RAG Frameworks

Aise frameworks jo RAG pipelines banana aasaan karte hain — document ingestion se retrieval aur generation tak.

---

## 1. LangChain / LangGraph

**Stars:** ~125K GitHub | **Language:** Python, JavaScript

### Architecture
Chains compose karne ke liye pipe operator (`|`) ke saath modular component-chaining. LangGraph typed nodes, conditional edges aur state management ke saath graph-based workflows add karta hai.

### Key Features
- 80+ document loaders, 25+ embedding methods
- Conversation memory aur context retention
- Bahut bada integration ecosystem (vector stores, retrievers, agents)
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
Complex agent systems jahan RAG ek badi workflow ka sirf ek component hai, aur stateful orchestration, tool use, memory aur multi-agent coordination chahiye.

### Tradeoffs
- Zyada token consumption (~2.4K avg per query)
- Zyada orchestration overhead (~10-14ms)
- Learning curve steep hai

---

## 2. LlamaIndex

**Stars:** ~46.5K GitHub | **Language:** Python, TypeScript

### Architecture
Imperative procedural pipeline: data ingestion (LlamaHub ke through 160+ connectors) → indexing → querying → postprocessing → response synthesis.

### Key Features
- 160+ data connectors (S3, Notion, Slack, Confluence, etc.)
- Hierarchical chunking aur auto-merging retrieval
- Complex queries ke liye sub-question decomposition
- 2025 mein ~35% retrieval accuracy improvement

### RAG Code Example
```python
from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

documents = SimpleDirectoryReader("data").load_data()
index = VectorStoreIndex.from_documents(documents)
query_engine = index.as_query_engine()
response = query_engine.query("What is RAG?")
```

### Best For
Document-heavy applications jahan retrieval quality sabse important hai — internal knowledge bases, enterprise reference systems.

### Tradeoffs
- Basic RAG ke liye LangChain se 30-40% kam code
- Low overhead (~6ms, ~1.6K tokens per query)
- Complex multi-step agent workflows ke liye kam suitable

---

## 3. Haystack (deepset)

**Stars:** ~25K GitHub | **Language:** Python

### Architecture
Pipeline-centric DAG model, jisme decorated components (`@component`) ke explicit input/output contracts hote hain.

### Key Features
- Hybrid retrieval (BM25 + dense) built in
- Cross-encoder re-ranking
- Built-in evaluation nodes
- Dynamic decision-making ke liye Router component
- First-class observability aur tracing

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
Aisa production RAG jisme testability, fine-grained control aur auditability chahiye.

### Tradeoffs
- Sabse kam token usage (~1.57K avg)
- LangChain se chhota ecosystem
- Zyada explicit wiring karni padti hai

---

## 4. Semantic Kernel (Microsoft)

**Stars:** ~27.7K GitHub | **Language:** C# (.NET), Python

### Architecture
Central `Kernel` class, attribute-driven plugin system (`[KernelFunction]`) ke saath. .NET dependency injection patterns par bana hai.

### Key Features
- Native vector store abstractions (Azure AI Search, Qdrant, Chroma)
- Agent threads mein automatic document retrieval ke liye `TextSearchProvider`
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
.NET/Azure enterprise teams jinhe Microsoft cloud integration ke saath multi-provider abstraction chahiye.

---

## 5. RAGFlow (Open-Source)

**Stars:** ~70K GitHub | **Language:** Python

### Architecture
All-in-one open-source RAG engine — ingestion se retrieval aur agent orchestration tak sab ek hi product mein.

### Key Features
- AI data ke liye built-in ETL (multi-format ingestion)
- High-precision hybrid search (vector + BM25 + tensor + re-ranking)
- MCP support ke saath visual agent workflow builder
- Pre-built industry solutions (legal, finance, manufacturing)

### Best For
Aisi teams jo alag-alag tools jode bina ek complete RAG platform chahti hain.

### Pricing
Free tier (5 apps, 0.1GB). Starter $29/mo. Pro $129/mo. Enterprise custom.

---

## 6. Dify (Open-Source)

**Stars:** ~114K GitHub | **Language:** Python

### Architecture
RAG aur AI applications ke liye visual workflow builder. No-code/low-code.

### Best For
Sabse fast prototyping, aur non-technical users jo RAG workflows bana rahe hain.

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
| Auditability ke saath production RAG | Haystack |
| .NET / Azure enterprise stack | Semantic Kernel |
| Visual workflows, no-code | Dify ya RAGFlow |
| Minimal code, auto-prompt tuning | DSPy |
| All-in-one platform | RAGFlow |

### Common Production Pattern
**Indexing/retrieval ke liye LlamaIndex + orchestration ke liye LangChain/LangGraph** — yeh LlamaIndex ki retrieval quality ko LangChain ki agent aur workflow capabilities ke saath combine karta hai.

---

*Sources: AIMultiple, Sider, DevLeader, IBM, Reintech, AlphaCorp, LangCopilot*
