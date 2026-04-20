from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from .config import Config

db = SQLAlchemy()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    CORS(app)

    from .auth.routes import auth_bp
    from .documents.routes import documents_bp
    from .query.routes import query_bp
    from .history.routes import history_bp

    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(documents_bp, url_prefix='/documents')
    app.register_blueprint(query_bp, url_prefix='/query')
    app.register_blueprint(history_bp, url_prefix='/history')

    with app.app_context():
        db.create_all()

    return app
