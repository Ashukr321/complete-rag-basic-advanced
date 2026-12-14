# RAG Evaluation

Kaise measure karein ki aapka RAG system sach mein kaam kar raha hai ya nahi.

---

## Teen Core Quality Dimensions

| Dimension | Question | Low Hone Par Kya Fail Hota Hai |
|-----------|----------|-------------------------|
| **Context Relevance** | Kya retriever ne sahi documents dhoondhe? | LLM ko irrelevant context milta hai, galat topic ka answer deta hai |
| **Faithfulness** | Kya answer retrieved context par grounded hai? | Hallucination — model cheezein khud se bana leta hai |
| **Answer Relevance** | Kya answer user ke question ko address karta hai? | Information sahi hai lekin answer galat |

---

## Retrieval Metrics

Yeh measure karte hain ki retriever relevant documents kitni achhi tarah dhoondhta hai.

| Metric | Kya Measure Karta Hai | Formula |
|--------|-----------------|---------|
| **Precision@K** | Top-K retrieved docs mein se kitne relevant hain? | Relevant in K / K |
| **Recall@K** | Saare relevant docs mein se kitne top-K mein retrieve hue? | Retrieved relevant / Total relevant |
| **MRR (Mean Reciprocal Rank)** | Pehla sahi doc kitni jaldi aata hai? | 1 / rank of first relevant |
| **nDCG** | Position ke hisaab se weighted relevance | Neeche rank hue relevant docs ko penalize karta hai |
| **Context Precision** | Kya relevant context upar rank hua hai? | Relevant statements / Total retrieved |
| **Context Recall** | Kya retrieved context saari zaruri info cover karta hai? | Matched gold statements / Total gold |

---

## Generation Metrics

Yeh measure karte hain ki LLM retrieved context se answers kitni achhi tarah generate karta hai.

| Metric | Kya Measure Karta Hai |
|--------|-----------------|
| **Faithfulness** | Kya answer ke saare claims retrieved context se supported hain? |
| **Answer Relevance** | Kya answer actual question ko address karta hai? |
| **Answer Correctness** | Ground truth ke comparison mein kya answer factually sahi hai? |
| **Hallucination Rate** | Unsupported/fabricated content ka percentage |
| **Citation Coverage** | Kya claims source references se backed hain? |

---

## Measure Karne Wali Chaar Abilities (Prompting Guide)

| Ability | Test |
|---------|------|
| **Noise Robustness** | Kya system irrelevant retrieved documents ko handle kar sakta hai? |
| **Negative Rejection** | Jab retrieval helpful na ho, kya woh "I don't know" bol sakta hai? |
| **Information Integration** | Kya woh multiple retrieved passages ko mila kar synthesize kar sakta hai? |
| **Counterfactual Robustness** | Kya woh misleading retrieved content ko resist kar sakta hai? |

---

## RAGAS Framework (Primary Open-Source Tool)

**RAGAS** (Retrieval-Augmented Generation Assessment Suite) leading evaluation framework hai.

### Core Metrics

| Metric | Ground Truth Chahiye? | Kaise Calculate Hota Hai |
|--------|-------------------|-------------------|
| **Faithfulness** | Nahi | Answer se claims extract karo → har claim ko context ke against verify karo → supported claims ka ratio |
| **Answer Relevancy** | Nahi | LLM answer se questions generate karta hai → original query se similarity measure karta hai |
| **Context Precision** | Haan | Retrieved results mein relevant items upar rank hote hain |
| **Context Recall** | Haan | Retrieved context se match hue gold reference statements |
| **Answer Correctness** | Haan | Gold standard reference answers ke against comparison |
| **Noise Sensitivity** | Nahi | Irrelevant context inject karne par quality kitni girti hai |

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
Zyada tar metrics ke liye RAGAS **reference-free** hai — faithfulness aur answer relevancy ke liye aapko human-written ground truth ki zarurat nahi hoti. Andar se yeh LLM-as-judge use karta hai.

---

## Doosre Evaluation Tools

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
- **Microsoft RAG Experiment Accelerator** — Multiple RAG strategies ko test karo

---

## Track Karne Wale Production Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| Retrieval Precision | 85-95% | Kya retrieved docs relevant hain? |
| Faithfulness Score | 85-95% | Kya answer grounded hai? |
| Hallucination Rate | <5% | Optimized systems 2-5% achieve karte hain |
| Latency (e2e) | 2-5 seconds | Complex queries ke liye |
| Cost per Query | $0.01-$0.05 | Budget ke liye monitor karo |
| Cache Hit Rate | Trend track karo | Zyada = kam cost |

---

## Evaluation Best Practices

1. **Retriever aur generator ko alag-alag evaluate karo** — Pata chalta hai ki kis component mein improvement chahiye
2. **Ek golden test set banao** — Domain experts ground truth ke roop mein question-answer pairs banate hain
3. **Synthetic data dhyan se use karo** — Testing scale karne mein help karta hai lekin manual verification chahiye
4. **Time ke saath metrics track karo** — Alerts trigger karne ke liye drift detection thresholds set karo
5. **Components ko independently A/B test karo** — Ek time par ek hi cheez badlo (chunking, embedding, retriever, prompt)
6. **Edge cases test karo** — Jin queries ka koi answer nahi, ambiguous queries, multi-hop reasoning
7. **Shadow deployments** — Naye pipeline ko production ke saath-saath chalao, switch karne se pehle compare karo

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
