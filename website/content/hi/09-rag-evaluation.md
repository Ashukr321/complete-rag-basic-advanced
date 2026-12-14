# RAG Evaluation

कैसे मापें कि आपका RAG system सच में ठीक से काम कर रहा है या नहीं।

---

## तीन मुख्य Quality Dimensions

| Dimension | सवाल | कम होने पर क्या गड़बड़ होता है |
|-----------|----------|-------------------------|
| **Context Relevance** | क्या retriever ने सही documents ढूँढे? | LLM को irrelevant context मिलता है, वह गलत topic पर जवाब देता है |
| **Faithfulness** | क्या answer retrieved context पर आधारित है? | Hallucination — model बातें गढ़ लेता है |
| **Answer Relevance** | क्या answer user के सवाल का जवाब देता है? | जानकारी सही, लेकिन जवाब गलत |

---

## Retrieval Metrics

यह मापते हैं कि retriever relevant documents कितनी अच्छी तरह ढूँढता है।

| Metric | यह क्या मापता है | Formula |
|--------|-----------------|---------|
| **Precision@K** | Top-K retrieved docs में से कितने relevant हैं? | Relevant in K / K |
| **Recall@K** | सभी relevant docs में से कितने top-K में retrieve हुए? | Retrieved relevant / Total relevant |
| **MRR (Mean Reciprocal Rank)** | पहला सही doc कितनी जल्दी आता है? | 1 / rank of first relevant |
| **nDCG** | Position के हिसाब से weighted relevance | नीचे rank हुए relevant docs पर penalty |
| **Context Precision** | क्या relevant context ऊपर rank हुआ है? | Relevant statements / Total retrieved |
| **Context Recall** | क्या retrieved context में सारी ज़रूरी जानकारी है? | Matched gold statements / Total gold |

---

## Generation Metrics

यह मापते हैं कि LLM retrieved context से answers कितनी अच्छी तरह generate करता है।

| Metric | यह क्या मापता है |
|--------|-----------------|
| **Faithfulness** | क्या answer के सभी claims retrieved context से supported हैं? |
| **Answer Relevance** | क्या answer असली सवाल का जवाब देता है? |
| **Answer Correctness** | Ground truth की तुलना में क्या answer factually सही है? |
| **Hallucination Rate** | Unsupported/गढ़े हुए content का प्रतिशत |
| **Citation Coverage** | क्या claims के साथ source references दिए गए हैं? |

---

## मापने लायक चार क्षमताएँ (Prompting Guide)

| क्षमता | Test |
|---------|------|
| **Noise Robustness** | क्या system irrelevant retrieved documents को संभाल सकता है? |
| **Negative Rejection** | Retrieval मददगार न हो तो क्या यह "मुझे नहीं पता" कह सकता है? |
| **Information Integration** | क्या यह कई retrieved passages को मिलाकर जवाब बना सकता है? |
| **Counterfactual Robustness** | क्या यह misleading retrieved content से बच सकता है? |

---

## RAGAS Framework (मुख्य Open-Source Tool)

**RAGAS** (Retrieval-Augmented Generation Assessment Suite) सबसे आगे रहने वाला evaluation framework है।

### मुख्य Metrics

| Metric | Ground Truth चाहिए? | इसकी गणना कैसे होती है |
|--------|-------------------|-------------------|
| **Faithfulness** | नहीं | Answer से claims निकालें → हर claim को context से verify करें → supported claims का अनुपात |
| **Answer Relevancy** | नहीं | LLM answer से सवाल generate करता है → original query से similarity मापता है |
| **Context Precision** | हाँ | Retrieved results में relevant items ऊपर rank हुए हों |
| **Context Recall** | हाँ | Retrieved context से match होने वाले gold reference statements |
| **Answer Correctness** | हाँ | Gold standard reference answers से तुलना |
| **Noise Sensitivity** | नहीं | Irrelevant context डालने पर quality में गिरावट |

### इस्तेमाल का उदाहरण
```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision

results = evaluate(
    dataset=eval_dataset,
    metrics=[faithfulness, answer_relevancy, context_precision],
)
print(results)
```

### मुख्य फ़ायदा
ज़्यादातर metrics के लिए RAGAS **reference-free** है — faithfulness और answer relevancy के लिए आपको इंसान द्वारा लिखे ground truth की ज़रूरत नहीं होती। अंदरूनी तौर पर यह LLM-as-judge का इस्तेमाल करता है।

---

## दूसरे Evaluation Tools

| Tool | Focus | मुख्य Feature |
|------|-------|-------------|
| **RAGAS** | Comprehensive RAG eval | Reference-free metrics, synthetic test data |
| **DeepEval** | Unit test जैसा eval | PyTest integration, custom criteria |
| **TruLens** | Observability | Dashboards, LangChain/LlamaIndex integration |
| **Giskard/RAGET** | Safety testing | Hallucination, prompt injection, bias detection |
| **Arize Phoenix** | Production monitoring | Clustering, pattern analysis |
| **Patronus AI** | Enterprise eval | Fine-tuned hallucination detection (Lynx 2.0) |
| **MLflow LLM Evaluator** | MLOps integration | Model registry, experiment tracking |

### Cloud Provider Tools
- **AWS Bedrock Eval** — Citation precision, enterprise metrics
- **Google Vertex AI Eval** — Human + model-based metrics
- **Microsoft RAG Experiment Accelerator** — कई RAG strategies को test करना

---

## Production में Track करने लायक Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| Retrieval Precision | 85-95% | क्या retrieved docs relevant हैं? |
| Faithfulness Score | 85-95% | क्या answer grounded है? |
| Hallucination Rate | <5% | Optimized systems 2-5% तक पहुँचते हैं |
| Latency (e2e) | 2-5 seconds | Complex queries के लिए |
| Cost per Query | $0.01-$0.05 | Budget के लिए monitor करें |
| Cache Hit Rate | Trend track करें | ज़्यादा = कम cost |

---

## Evaluation की Best Practices

1. **Retriever और generator को अलग-अलग evaluate करें** — पता चलता है कि किस component में सुधार चाहिए
2. **एक golden test set बनाएँ** — Domain experts ground truth के रूप में question-answer pairs बनाते हैं
3. **Synthetic data सावधानी से इस्तेमाल करें** — Testing को scale करने में मदद करता है, लेकिन manual verification ज़रूरी है
4. **समय के साथ metrics track करें** — Alerts trigger करने के लिए drift detection thresholds सेट करें
5. **Components को अलग-अलग A/B test करें** — एक बार में एक ही चीज़ बदलें (chunking, embedding, retriever, prompt)
6. **Edge cases test करें** — जिन queries का कोई answer नहीं, ambiguous queries, multi-hop reasoning
7. **Shadow deployments** — नई pipeline को production के साथ-साथ चलाएँ, switch करने से पहले तुलना करें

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

*स्रोत: RAGAS, Prompting Guide, Patronus AI, Meilisearch, Label Your Data, IBM Research*
