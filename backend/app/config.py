import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY')
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', 'uploads')
    CHROMA_PATH = os.getenv('CHROMA_PATH', 'chroma_store')
    GROQ_API_KEY = os.getenv('GROQ_API_KEY')
    MAX_CONTENT_LENGTH = 20 * 1024 * 1024
