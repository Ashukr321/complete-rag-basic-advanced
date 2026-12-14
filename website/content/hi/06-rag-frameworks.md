# RAG Frameworks

ऐसे frameworks जो RAG pipelines बनाना आसान करते हैं — document ingestion से लेकर retrieval और generation तक।

---

## 1. LangChain / LangGraph

**Stars:** ~125K GitHub | **Language:** Python, JavaScript

### Architecture
Chains बनाने के लिए pipe operator (`|`) के साथ modular component-chaining। LangGraph इसमें typed nodes, conditional edges और state management वाले graph-based workflows जोड़ता है।

### मुख्य Features
- 80+ document loaders, 25+ embedding methods
- Conversation memory और context retention
- विशाल integration ecosystem (vector stores, retrievers, agents)
- LangGraph: multi-branch workflows, retries, cycles, parallel execution

### RAG Code का उदाहरण
```python
from langchain.chains import RetrievalQA
from langchain.vectorstores import Chroma
from langchain.embeddings import OpenAIEmbeddings

vectorstore = Chroma.from_documents(docs, OpenAIEmbeddings())
qa = RetrievalQA.from_chain_type(llm=llm, retriever=vectorstore.as_retriever())
result = qa.invoke("What is RAG?")
```

### किसके लिए सबसे अच्छा
जटिल agent systems, जहाँ RAG एक बड़े workflow का सिर्फ़ एक हिस्सा है और उस workflow को stateful orchestration, tool use, memory और multi-agent coordination चाहिए।

### Tradeoffs
- ज़्यादा token खपत (~2.4K औसत प्रति query)
- ज़्यादा orchestration overhead (~10-14ms)
- सीखने में ज़्यादा कठिन

---

## 2. LlamaIndex

**Stars:** ~46.5K GitHub | **Language:** Python, TypeScript

### Architecture
Imperative procedural pipeline: data ingestion (LlamaHub के ज़रिए 160+ connectors) → indexing → querying → postprocessing → response synthesis।

### मुख्य Features
- 160+ data connectors (S3, Notion, Slack, Confluence आदि)
- Hierarchical chunking और auto-merging retrieval
- जटिल queries के लिए sub-question decomposition
- 2025 में retrieval accuracy में ~35% सुधार

### RAG Code का उदाहरण
```python
from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

documents = SimpleDirectoryReader("data").load_data()
index = VectorStoreIndex.from_documents(documents)
query_engine = index.as_query_engine()
response = query_engine.query("What is RAG?")
```

### किसके लिए सबसे अच्छा
Documents से भरे applications जहाँ retrieval quality सबसे ज़्यादा मायने रखती है — internal knowledge bases, enterprise reference systems।

### Tradeoffs
- Basic RAG के लिए LangChain से 30-40% कम code
- कम overhead (~6ms, ~1.6K tokens प्रति query)
- जटिल multi-step agent workflows के लिए कम उपयुक्त

---

## 3. Haystack (deepset)

**Stars:** ~25K GitHub | **Language:** Python

### Architecture
Pipeline-centric DAG model, जिसमें decorated components (`@component`) के explicit input/output contracts होते हैं।

### मुख्य Features
- Hybrid retrieval (BM25 + dense) built in
- Cross-encoder re-ranking
- Built-in evaluation nodes
- Dynamic decision-making के लिए Router component
- First-class observability और tracing

### RAG Code का उदाहरण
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

### किसके लिए सबसे अच्छा
ऐसा production RAG जिसमें testability, बारीक control और auditability चाहिए।

### Tradeoffs
- सबसे कम token usage (~1.57K औसत)
- LangChain से छोटा ecosystem
- ज़्यादा explicit wiring करनी पड़ती है

---

## 4. Semantic Kernel (Microsoft)

**Stars:** ~27.7K GitHub | **Language:** C# (.NET), Python

### Architecture
Central `Kernel` class, जिसमें attribute-driven plugin system (`[KernelFunction]`) है। .NET dependency injection patterns पर बना है।

### मुख्य Features
- Native vector store abstractions (Azure AI Search, Qdrant, Chroma)
- Agent threads में automatic document retrieval के लिए `TextSearchProvider`
- Multi-agent orchestration (sequential, concurrent, handoff)
- OpenTelemetry integration
- First-party Azure integration

### RAG Code का उदाहरण (C#)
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

### किसके लिए सबसे अच्छा
.NET/Azure enterprise teams, जिन्हें Microsoft cloud integration के साथ multi-provider abstraction चाहिए।

---

## 5. RAGFlow (Open-Source)

**Stars:** ~70K GitHub | **Language:** Python

### Architecture
All-in-one open-source RAG engine — ingestion से retrieval और agent orchestration तक, सब एक ही product में।

### मुख्य Features
- AI data के लिए built-in ETL (multi-format ingestion)
- High-precision hybrid search (vector + BM25 + tensor + re-ranking)
- MCP support के साथ visual agent workflow builder
- पहले से बने industry solutions (legal, finance, manufacturing)

### किसके लिए सबसे अच्छा
ऐसी teams जो अलग-अलग tools जोड़े बिना एक पूरा RAG platform चाहती हैं।

### Pricing
Free tier (5 apps, 0.1GB)। Starter $29/mo। Pro $129/mo। Enterprise custom।

---

## 6. Dify (Open-Source)

**Stars:** ~114K GitHub | **Language:** Python

### Architecture
RAG और AI applications के लिए visual workflow builder। No-code/low-code।

### किसके लिए सबसे अच्छा
सबसे तेज़ prototyping, RAG workflows बनाने वाले non-technical users।

---

## Benchmark तुलना (100 standardized queries)

| Framework | औसत Tokens/Query | Framework Overhead | Accuracy |
|-----------|-----------------|-------------------|----------|
| **Haystack** | ~1.57K | ~5.9ms | 100% |
| **LlamaIndex** | ~1.60K | ~6.0ms | 100% |
| **DSPy** | ~2.03K | ~3.5ms | 100% |
| **LangGraph** | ~2.03K | ~14.0ms | 100% |
| **LangChain** | ~2.40K | ~10.0ms | 100% |

---

## Decision Matrix

| ज़रूरत | सबसे अच्छा विकल्प |
|------|-----------|
| सरल document Q&A, तेज़ setup | LlamaIndex |
| जटिल agent + RAG workflows | LangChain / LangGraph |
| Auditability के साथ production RAG | Haystack |
| .NET / Azure enterprise stack | Semantic Kernel |
| Visual workflows, no-code | Dify या RAGFlow |
| कम से कम code, auto-prompt tuning | DSPy |
| All-in-one platform | RAGFlow |

### आम Production Pattern
**Indexing/retrieval के लिए LlamaIndex + orchestration के लिए LangChain/LangGraph** — यह LlamaIndex की retrieval quality को LangChain की agent और workflow क्षमताओं के साथ जोड़ता है।

---

*स्रोत: AIMultiple, Sider, DevLeader, IBM, Reintech, AlphaCorp, LangCopilot*
