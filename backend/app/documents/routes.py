import os
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from .. import db
from ..models import Document
from ..rag.ingestor import ingest_document

documents_bp = Blueprint('documents', __name__)

ALLOWED_EXTENSIONS = {'pdf', 'docx', 'txt'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@documents_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload():
    user_id = get_jwt_identity()

    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not supported. Use PDF, DOCX or TXT'}), 400

    file_type = file.filename.rsplit('.', 1)[1].lower()
    upload_folder = current_app.config['UPLOAD_FOLDER']
    chroma_path = current_app.config['CHROMA_PATH']

    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(upload_folder, file.filename)
    file.save(file_path)

    document = Document(
        user_id=user_id,
        file_name=file.filename,
        file_type=file_type,
        status='processing'
    )
    db.session.add(document)
    db.session.commit()

    try:
        chunk_count = ingest_document(
            file_path=file_path,
            file_type=file_type,
            doc_id=document.doc_id,
            chroma_path=chroma_path
        )

        document.chunk_count = chunk_count
        document.status = 'indexed'
        db.session.commit()

        return jsonify({
            'message': 'Document uploaded and indexed successfully',
            'doc_id': document.doc_id,
            'file_name': file.filename,
            'chunk_count': chunk_count,
            'status': 'indexed'
        }), 201

    except Exception as e:
        document.status = 'failed'
        db.session.commit()
        return jsonify({'error': f'Failed to process document: {str(e)}'}), 500
    
@documents_bp.route('/upload/batch', methods=['POST'])
@jwt_required()
def batch_upload():
    user_id = get_jwt_identity()

    if 'files' not in request.files:
        return jsonify({'error': 'No files provided'}), 400

    files = request.files.getlist('files')

    if len(files) == 0:
        return jsonify({'error': 'No files selected'}), 400

    if len(files) > 10:
        return jsonify({'error': 'Maximum 10 files per batch'}), 400

    results = []
    upload_folder = current_app.config['UPLOAD_FOLDER']
    chroma_path = current_app.config['CHROMA_PATH']
    os.makedirs(upload_folder, exist_ok=True)

    for file in files:
        if not allowed_file(file.filename):
            results.append({
                'file_name': file.filename,
                'status': 'skipped',
                'reason': 'Unsupported format'
            })
            continue

        file_type = file.filename.rsplit('.', 1)[1].lower()
        file_path = os.path.join(upload_folder, file.filename)
        file.save(file_path)

        document = Document(
            user_id=user_id,
            file_name=file.filename,
            file_type=file_type,
            status='processing'
        )
        db.session.add(document)
        db.session.commit()

        try:
            chunk_count = ingest_document(
                file_path=file_path,
                file_type=file_type,
                doc_id=document.doc_id,
                chroma_path=chroma_path
            )
            document.chunk_count = chunk_count
            document.status = 'indexed'
            db.session.commit()
            results.append({
                'file_name': file.filename,
                'doc_id': document.doc_id,
                'chunk_count': chunk_count,
                'status': 'indexed'
            })
        except Exception as e:
            document.status = 'failed'
            db.session.commit()
            results.append({
                'file_name': file.filename,
                'status': 'failed',
                'reason': str(e)
            })

    return jsonify({
        'total': len(files),
        'results': results
    }), 200


@documents_bp.route('/', methods=['GET'])
@jwt_required()
def get_documents():
    user_id = get_jwt_identity()
    documents = Document.query.filter_by(user_id=user_id).all()

    return jsonify([{
        'doc_id': doc.doc_id,
        'file_name': doc.file_name,
        'file_type': doc.file_type,
        'chunk_count': doc.chunk_count,
        'status': doc.status,
        'upload_at': doc.upload_at.isoformat()
    } for doc in documents]), 200
