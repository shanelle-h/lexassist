import os
from langchain_groq import ChatGroq
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import FastEmbedEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser


LEGAL_PROMPT = """You are an expert legal research assistant specialising in Kenyan and African law.

Using ONLY the legal documents provided below as context, answer the user's question with:
1. A clear and concise summary of the relevant law or precedent
2. Key legal entities (parties, courts, statutes, articles, sections)
3. The main legal arguments or holdings
4. A brief insight on how this applies to the user's query

If the context does not contain enough information to answer the question, say so clearly.
Do not make up laws, cases or statutes that are not in the provided context.

Context from legal documents:
{context}

User question: {question}

Provide your response in this exact JSON format:
{{
    "summary": "your summary here",
    "entities": ["entity1", "entity2", "entity3"],
    "arguments": "key arguments and holdings here",
    "insights": "practical insights here",
    "confidence": 0.95
}}

Return only valid JSON with no extra text before or after it.
"""


def get_vector_store(chroma_path):
    embeddings = FastEmbedEmbeddings()
    vector_store = Chroma(
        persist_directory=chroma_path,
        embedding_function=embeddings
    )
    return vector_store


def retrieve_and_generate(query_text, chroma_path, groq_api_key, top_k=5):
    vector_store = get_vector_store(chroma_path)

    retriever = vector_store.as_retriever(
        search_type='similarity',
        search_kwargs={'k': top_k}
    )

    retrieved_docs = retriever.invoke(query_text)

    if not retrieved_docs:
        return {
            'summary': 'No relevant documents found. Please upload legal documents first.',
            'entities': [],
            'arguments': '',
            'insights': '',
            'confidence': 0.0,
            'sources_used': 0
        }

    context = '\n\n---\n\n'.join([
        f"Source: {doc.metadata.get('source', 'Unknown')}\n{doc.page_content}"
        for doc in retrieved_docs
    ])

    llm = ChatGroq(
        api_key=groq_api_key,
        model_name='llama-3.3-70b-versatile',
        temperature=0.1
    )

    prompt = ChatPromptTemplate.from_template(LEGAL_PROMPT)

    chain = prompt | llm | StrOutputParser()

    raw_response = chain.invoke({
        'context': context,
        'question': query_text
    })

    import json
    try:
        result = json.loads(raw_response.strip())
    except json.JSONDecodeError:
        result = {
            'summary': raw_response,
            'entities': [],
            'arguments': '',
            'insights': '',
            'confidence': 0.5
        }

    result['sources_used'] = len(retrieved_docs)
    return result
