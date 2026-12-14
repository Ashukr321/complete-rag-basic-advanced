# RAG Evaluation

How to measure whether your RAG system is actually working.

---

## Three Core Quality Dimensions

| Dimension | Question | What Fails When It's Low |
|-----------|----------|-------------------------|
| **Context Relevance** | Did the retriever find the right documents? | LLM gets irrelevant context, answers wrong topic |
| **Faithfulness** | Is the answer grounded in the retrieved context? | Hallucination — model makes things up |
| **Answer Relevance** | Does the answer address the user's question? | Correct information but wrong answer |

---

## Retrieval Metrics

Measure how well the retriever finds relevant documents.

| Metric | What It Measures | Formula |
|--------|-----------------|---------|
| **Precision@K** | Of top-K retrieved docs, how many are relevant? | Relevant in K / K |
| **Recall@K** | Of all relevant docs, how many were retrieved in top-K? | Retrieved relevant / Total relevant |
| **MRR (Mean Reciprocal Rank)** | How early does the first correct doc appear? | 1 / rank of first relevant |
| **nDCG** | Relevance weighted by position | Penalizes relevant docs ranked low |
| **Context Precision** | Is relevant context ranked higher? | Relevant statements / Total retrieved |
| **Context Recall** | Does retrieved context cover all needed info? | Matched gold statements / Total gold |

---

## Generation Metrics

Measure how well the LLM generates answers from retrieved context.

| Metric | What It Measures |
|--------|-----------------|
| **Faithfulness** | Are all claims in the answer supported by retrieved context? |
| **Answer Relevance** | Does the answer address the actual question? |
| **Answer Correctness** | Is the answer factually correct vs. ground truth? |
| **Hallucination Rate** | Percentage of unsupported/fabricated content |
| **Citation Coverage** | Are claims backed with source references? |

---

## Four Abilities to Measure (Prompting Guide)

| Ability | Test |
|---------|------|
| **Noise Robustness** | Can the system handle irrelevant retrieved documents? |
| **Negative Rejection** | Can it say "I don't know" when retrieval is unhelpful? |
| **Information Integration** | Can it synthesize across multiple retrieved passages? |
| **Counterfactual Robustness** | Can it resist misleading retrieved content? |

---

## RAGAS Framework (Primary Open-Source Tool)

**RAGAS** (Retrieval-Augmented Generation Assessment Suite) is the leading evaluation framework.

### Core Metrics

| Metric | Needs Ground Truth? | How It's Calculated |
|--------|-------------------|-------------------|
| **Faithfulness** | No | Extract claims from answer → verify each against context → ratio of supported claims |
| **Answer Relevancy** | No | LLM generates questions from the answer → measures similarity to original query |
| **Context Precision** | Yes | Relevant items ranked higher in retrieved results |
| **Context Recall** | Yes | Gold reference statements matched by retrieved context |
| **Answer Correctness** | Yes | Comparison against gold standard reference answers |
| **Noise Sensitivity** | No | Quality degradation when irrelevant context is injected |

### Usage Example
```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision

results = evaluate(
    dataset=eval_dataset,
    metrics=[faithfulness, answer_relevancy, context_precision],
)
print(results)
```

### Key Advantage
RAGAS is **reference-free** for most metrics — you don't need human-written ground truth for faithfulness and answer relevancy. Uses LLM-as-judge internally.

---

## Other Evaluation Tools

| Tool | Focus | Key Feature |
|------|-------|-------------|
| **RAGAS** | Comprehensive RAG eval | Reference-free metrics, synthetic test data |
| **DeepEval** | Unit test-style eval | PyTest integration, custom criteria |
| **TruLens** | Observability | Dashboards, LangChain/LlamaIndex integration |
| **Giskard/RAGET** | Safety testing | Hallucination, prompt injection, bias detection |
| **Arize Phoenix** | Production monitoring | Clustering, pattern analysis |
| **Patronus AI** | Enterprise eval | Fine-tuned hallucination detection (Lynx 2.0) |
| **MLflow LLM Evaluator** | MLOps integration | Model registry, experiment tracking |

### Cloud Provider Tools
- **AWS Bedrock Eval** — Citation precision, enterprise metrics
- **Google Vertex AI Eval** — Human + model-based metrics
- **Microsoft RAG Experiment Accelerator** — Test multiple RAG strategies

---

## Production Metrics to Track

| Metric | Target | Notes |
|--------|--------|-------|
| Retrieval Precision | 85-95% | Are retrieved docs relevant? |
| Faithfulness Score | 85-95% | Is the answer grounded? |
| Hallucination Rate | <5% | Optimized systems achieve 2-5% |
| Latency (e2e) | 2-5 seconds | For complex queries |
| Cost per Query | $0.01-$0.05 | Monitor for budget |
| Cache Hit Rate | Track trend | Higher = lower cost |

---

## Evaluation Best Practices

1. **Evaluate retriever and generator separately** — Pinpoint which component needs improvement
2. **Build a golden test set** — Domain experts create question-answer pairs as ground truth
3. **Use synthetic data carefully** — Helps scale testing but needs manual verification
4. **Track metrics over time** — Set drift detection thresholds to trigger alerts
5. **A/B test components independently** — Change one thing at a time (chunking, embedding, retriever, prompt)
6. **Test edge cases** — Queries with no answer, ambiguous queries, multi-hop reasoning
7. **Shadow deployments** — Run new pipeline alongside production, compare before switching

---

## Benchmarks

| Benchmark | Focus |
|-----------|-------|
| **RAGBench** | General RAG performance |
| **CRAG** | Corrective retrieval evaluation |
| **LegalBench-RAG** | Legal domain RAG |
| **RGB** | Retrieval-generation balance |
| **RECALL** | Retrieval quality |
| **mtRAG (IBM)** | Multi-turn conversational RAG (110 conversations, 842 tasks) |

---

*Sources: RAGAS, Prompting Guide, Patronus AI, Meilisearch, Label Your Data, IBM Research*
