from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from .. import db
from ..models import Query, Response, Session
from ..rag.retriever import retrieve_and_generate

query_bp = Blueprint('query', __name__)


@query_bp.route('/', methods=['POST'])
@jwt_required()
def query():
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data or not data.get('query_text'):
        return jsonify({'error': 'Query text is required'}), 400

    session_id = data.get('session_id')
    if not session_id:
        session = Session(user_id=user_id)
        db.session.add(session)
        db.session.commit()
        session_id = session.session_id

    query_record = Query(
        user_id=user_id,
        session_id=session_id,
        query_text=data['query_text']
    )
    db.session.add(query_record)
    db.session.commit()

    try:
        result = retrieve_and_generate(
            query_text=data['query_text'],
            chroma_path=current_app.config['CHROMA_PATH'],
            groq_api_key=current_app.config['GROQ_API_KEY'],
            top_k=data.get('top_k', 5)
        )

        response_record = Response(
            query_id=query_record.query_id,
            summary=result.get('summary'),
            entities=result.get('entities'),
            arguments=result.get('arguments'),
            confidence=result.get('confidence')
        )
        db.session.add(response_record)
        db.session.commit()

        return jsonify({
            'query_id': query_record.query_id,
            'session_id': session_id,
            'summary': result.get('summary'),
            'entities': result.get('entities'),
            'arguments': result.get('arguments'),
            'insights': result.get('insights'),
            'confidence': result.get('confidence'),
            'sources_used': result.get('sources_used')
        }), 200

    except Exception as e:
        return jsonify({'error': f'Query failed: {str(e)}'}), 500
