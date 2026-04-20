import os
import shutil
from langchain_community.document_loaders import PyPDFLoader, Docx2txtLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import FastEmbedEmbeddings
from flask import current_app


def get_vector_store(chroma_path):
    embeddings = FastEmbedEmbeddings()
    vector_store = Chroma(
        persist_directory=chroma_path,
        embedding_function=embeddings
    )
    return vector_store


def load_document(file_path, file_type):
    if file_type == 'pdf':
        loader = PyPDFLoader(file_path)
    elif file_type == 'docx':
        loader = Docx2txtLoader(file_path)
    elif file_type == 'txt':
        loader = TextLoader(file_path)
    else:
        raise ValueError(f'Unsupported file type: {file_type}')

    documents = loader.load()
    return documents


def ingest_document(file_path, file_type, doc_id, chroma_path):
    documents = load_document(file_path, file_type)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=['\n\n', '\n', '. ', ' ', '']
    )

    chunks = splitter.split_documents(documents)

    for i, chunk in enumerate(chunks):
        chunk.metadata['doc_id'] = str(doc_id)
        chunk.metadata['chunk_index'] = i

    vector_store = get_vector_store(chroma_path)
    vector_store.add_documents(chunks)

    return len(chunks)
