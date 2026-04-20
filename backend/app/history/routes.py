from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import Query, Response, Session

history_bp = Blueprint('history', __name__)


@history_bp.route('/', methods=['GET'])
@jwt_required()
def get_history():
    user_id = get_jwt_identity()

    queries = Query.query.filter_by(user_id=user_id)\
        .order_by(Query.created_at.desc())\
        .limit(50)\
        .all()

    history = []
    for q in queries:
        entry = {
            'query_id': q.query_id,
            'session_id': q.session_id,
            'query_text': q.query_text,
            'created_at': q.created_at.isoformat(),
            'response': None
        }
        if q.response:
            entry['response'] = {
                'summary': q.response.summary,
                'entities': q.response.entities,
                'arguments': q.response.arguments,
                'confidence': q.response.confidence
            }
        history.append(entry)

    return jsonify(history), 200
