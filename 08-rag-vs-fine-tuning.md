# RAG vs Fine-Tuning

Two approaches to make LLMs work with domain-specific knowledge. They solve different problems and are often complementary.

---

## Core Difference

- **RAG** retrieves external knowledge at inference time — the model itself is unchanged
- **Fine-tuning** trains domain knowledge into the model's weights — no external retrieval needed

> "Fine-tuning teaches the model **how** to reason and respond; RAG provides **what** to reason about."

---

## Side-by-Side Comparison

| Dimension | RAG | Fine-Tuning |
|-----------|-----|-------------|
| **How it works** | Retrieves context at inference time | Trains domain data into model weights |
| **Data freshness** | Always current (update docs, refresh index) | Static — requires retraining |
| **Factual accuracy** | High (retrieves exact sources) | Variable — prone to hallucination |
| **Hallucination risk** | Lower (grounded in retrieved docs) | Higher (generates from learned patterns) |
| **Source attribution** | Easy — can cite retrieved documents | Difficult — knowledge baked into weights |
| **Setup cost** | Moderate (retrieval infrastructure) | High (compute + expertise) |
| **Ongoing cost** | Lower | Higher (periodic retraining) |
| **Latency** | Slightly higher (retrieval step adds time) | Lower (no retrieval step) |
| **Context window** | Limited by model's input size | N/A — knowledge is in weights |
| **Data privacy** | Data stays external, access revocable | Data absorbed into model permanently |
| **Specialization** | Knowledge retrieval | Style, tone, reasoning patterns |

---

## When to Use RAG

- Frequently changing information (news, policies, inventory)
- Large document collections (thousands of PDFs, wikis)
- Source citations required (legal, compliance, research)
- Multi-tenant access control (different users see different data)
- Audit trails needed (track what information was used)
- Rapid deployment (no training required)
- Cost sensitivity (no GPU training costs)

**Examples:** Customer support over product docs, internal knowledge base Q&A, legal document search, medical literature queries.

---

## When to Use Fine-Tuning

- Consistent brand voice or writing style
- Domain-specific vocabulary and jargon
- Standardized output formats (structured JSON, specific templates)
- Particular reasoning methods for a domain
- Small, stable knowledge base that rarely changes
- Latency-critical applications (no retrieval step)

**Examples:** Medical report generation in specific format, code generation in company's style, domain-specific classification.

---

## When to Use Both (RAFT Approach)

The **most effective approach** for many enterprise use cases combines both:

1. **Fine-tune** the model on domain data → teaches it domain vocabulary, style, and reasoning patterns
2. **Deploy with RAG** → provides current, verifiable facts at inference time

```
Fine-tuned Model (knows HOW to reason about your domain)
        +
RAG Pipeline (provides WHAT to reason about)
        =
Best results
```

This is particularly effective for smaller models (up to 3B parameters) where fine-tuning compensates for limited parametric knowledge.

---

## Common Mistakes

| Mistake | Why It Fails |
|---------|-------------|
| Fine-tuning to embed factual knowledge | Facts in weights hallucinate; facts should come from retrieval |
| Choosing RAG for style/tone problems | RAG retrieves facts, not style — fine-tune for that |
| Skipping RAG because "the model knows enough" | Training data is stale and lacks your private data |
| Over-investing in fine-tuning before trying RAG | RAG is cheaper, faster to deploy, and often sufficient |

---

## Decision Flowchart

```mermaid
flowchart TD
    q1{"Is the knowledge frequently updated?"} -->|Yes| r1["RAG"]
    q1 -->|No| q2{"Do you need source citations?"}
    q2 -->|Yes| r2["RAG"]
    q2 -->|No| q3{"Is this about style/tone/format?"}
    q3 -->|Yes| f1["Fine-Tuning"]
    q3 -->|No| q4{"Is the knowledge base large (1000s of docs)?"}
    q4 -->|Yes| r3["RAG"]
    q4 -->|No| b1["Consider Fine-Tuning or Both"]
```

---

## Cost Comparison

| Aspect | RAG | Fine-Tuning |
|--------|-----|-------------|
| Initial setup | Vector DB + embedding pipeline | GPU compute + training pipeline |
| Per-query cost | Embedding + retrieval + generation | Generation only |
| Update cost | Re-embed changed documents | Full retraining cycle |
| Infrastructure | Vector database, embedding service | Training infrastructure, model hosting |
| Time to first result | Hours (index documents) | Days to weeks (training + evaluation) |

---

*Sources: IBM, Contextual AI, Databricks, Oracle, Red Hat, Prompting Guide*
