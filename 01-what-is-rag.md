# What is RAG (Retrieval-Augmented Generation)?

## Definition

**Retrieval-Augmented Generation (RAG)** is an AI architecture that optimizes the output of a Large Language Model (LLM) by connecting it with external knowledge bases before generating a response. Instead of relying solely on training data, the model first **retrieves** relevant information from authoritative sources, **augments** the prompt with that context, and then **generates** a grounded response.

> RAG is "an AI framework for retrieving facts from an external knowledge base to ground large language models on the most accurate, up-to-date information." — **IBM Research**

> RAG is "the process of optimizing the output of a large language model, so it references an authoritative knowledge base outside of its training data sources before generating a response." — **AWS**

> RAG is "an AI framework that combines traditional information retrieval systems (search, databases) with generative large language models." — **Google Cloud**

## Origin

The RAG framework was introduced in a **2020 research paper** by Patrick Lewis et al. at **Facebook AI Research (Meta)**: *"Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks."* The paper demonstrated that combining a pre-trained retriever (Dense Passage Retrieval) with a pre-trained sequence-to-sequence generator (BART) outperformed purely parametric models on knowledge-intensive benchmarks.

## The Problem RAG Solves

LLMs have inherent limitations that RAG addresses:

| Problem | Description |
|---------|-------------|
| **Knowledge Cutoff** | LLMs only know what was in their training data up to a specific date |
| **Hallucination** | Models fabricate plausible-sounding but incorrect information |
| **No Domain Data** | Models lack access to private, organizational, or specialized data |
| **Staleness** | Answers become outdated as the world changes |
| **No Source Attribution** | Users cannot verify where an answer came from |

AWS describes an unaugmented LLM as *"the over-enthusiastic new employee who refuses to stay informed with current events but will always answer every question with absolute confidence."* RAG fixes this by redirecting the model to retrieve from predetermined authoritative sources before answering.

## Core Concept

```
User Query → Retrieve Relevant Documents → Augment Prompt with Context → Generate Grounded Response
```

The three words in the name map directly to the three steps:

1. **Retrieval** — Search external knowledge bases for information relevant to the query
2. **Augmentation** — Combine retrieved context with the original prompt
3. **Generation** — Use the LLM to produce a response grounded in the retrieved data

## Key Benefits

1. **Cost-Efficient** — No expensive model retraining; new data is introduced cheaply
2. **Current Information** — Connects models to live, up-to-date data sources
3. **Reduced Hallucinations** — Anchors responses in factual, authoritative data
4. **Trust Through Citations** — Enables source attribution so users can verify answers
5. **Developer Control** — Knowledge sources can be swapped without retraining
6. **Data Security** — External data stays external; access can be revoked at any time
7. **Expanded Capabilities** — One model handles a wider range of domain-specific queries

## Who Uses RAG

RAG is used across industries wherever LLMs need access to current, private, or specialized data:

- **Enterprise Q&A** — Internal knowledge bases, HR chatbots, IT support
- **Customer Support** — Grounded responses from product documentation
- **Financial Services** — Client-specific reports, market analysis
- **Healthcare** — Patient records, medical literature
- **Legal** — Case law analysis, contract review
- **Research** — Scientific literature, patent databases
- **E-commerce** — Product recommendations from real-time inventory

## RAG at a Glance

```mermaid
flowchart LR
    a["User Query"] --> b["Retrieve from<br/>Knowledge Base"]
    b --> c["Augment Prompt<br/>with Context"]
    c --> d["LLM Generates<br/>Response"]
```

---

*Sources: IBM, AWS, Google Cloud, Microsoft, Meta AI Research, Prompting Guide*
