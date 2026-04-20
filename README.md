# LexAssist — Legal Research and Case Analysis Assistant

A full-stack AI-powered legal research assistant that enables legal professionals to upload legal documents and receive intelligent, context-aware analyses using Retrieval-Augmented Generation (RAG) and large language models.

Built as a final year project at Strathmore University, School of Computing and Engineering Sciences.

---

## Features

- Upload legal documents in PDF, DOCX and TXT format
- Semantic search across uploaded documents using ChromaDB
- AI-generated legal analysis including summaries, entity extraction and key arguments
- Secure JWT-based authentication
- Full session and query history
- Batch document upload support
- MySQL database for structured record keeping

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite |
| Backend | Python + Flask |
| AI Pipeline | LangChain + Groq API (Llama 3.3 70B) |
| Vector Store | ChromaDB + FastEmbed |
| Database | MySQL 8.0 (Docker) |
| Auth | JWT (Flask-JWT-Extended) |

---

## Prerequisites

Before running this project make sure you have the following installed:

- Python 3.10 or higher
- Node.js 18 or higher
- Docker Desktop
- Git

You will also need a free Groq API key from [console.groq.com](https://console.groq.com)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/shanelle-h/lexassist.git
cd lexassist
```

### 2. Start the MySQL database

```bash
docker network create lexassist-network

docker run -d \
  --name lexassist-db \
  --network lexassist-network \
  -e MYSQL_ROOT_PASSWORD=lexroot123 \
  -e MYSQL_DATABASE=lexassist \
  -e MYSQL_USER=lexuser \
  -e MYSQL_PASSWORD=lexpassword123 \
  -p 3308:3306 \
  -v lexassist-mysql-data:/var/lib/mysql \
  mysql:8.0
```

### 3. Set up the backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` folder:

```
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=mysql+pymysql://lexuser:lexpassword123@127.0.0.1:3308/lexassist
GROQ_API_KEY=your-groq-api-key-here
UPLOAD_FOLDER=uploads
CHROMA_PATH=chroma_store
```

Start the Flask server:

```bash
python run.py
```

The backend will run on `http://localhost:5000`

### 4. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

### 5. Open the app

Go to `http://localhost:5173` in your browser, register an account and start uploading legal documents.

---

## Project Structure

```
lexassist/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── models.py
│   │   ├── auth/
│   │   ├── documents/
│   │   ├── query/
│   │   ├── history/
│   │   └── rag/
│   ├── uploads/
│   ├── chroma_store/
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── pages/
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description | Auth required |
|---|---|---|---|
| POST | /auth/register | Register a new user | No |
| POST | /auth/login | Login and receive JWT | No |
| GET | /auth/me | Get current user info | Yes |
| POST | /documents/upload | Upload a single document | Yes |
| POST | /documents/upload/batch | Upload multiple documents | Yes |
| GET | /documents/ | List all uploaded documents | Yes |
| POST | /query/ | Submit a research query | Yes |
| GET | /history/ | Get query history | Yes |

---

## Author

**Shanelle Hilda Anyango Akongo**
Admission Number: 145587
BSc Informatics and Computer Science
Strathmore University, Nairobi, Kenya

---

## Supervisor

Mr. Stanslaus Mwongela
School of Computing and Engineering Sciences
Strathmore University