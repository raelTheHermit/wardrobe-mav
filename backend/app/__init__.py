import os
from pathlib import Path
from flask import Flask, jsonify
from flask_cors import CORS
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.exc import SQLAlchemyError
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

try:
    import cloudinary
except Exception:  # pragma: no cover - optional dependency until installed
    cloudinary = None

db = SQLAlchemy()
migrate = Migrate()


def create_app(test_config=None):
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    app = Flask(__name__)
    db_url = os.getenv('DATABASE_URL')
    if not db_url and not test_config:
        raise RuntimeError('DATABASE_URL is required. Copy backend/.env.example to backend/.env and configure PostgreSQL.')
    cloud_name = os.getenv('CLOUDINARY_CLOUD_NAME')
    api_key = os.getenv('CLOUDINARY_API_KEY')
    api_secret = os.getenv('CLOUDINARY_API_SECRET')
    cloudinary_url = os.getenv('CLOUDINARY_URL')
    media_dir = os.getenv('MEDIA_DIR', str(Path(__file__).resolve().parents[1] / 'media'))
    if not os.path.isabs(media_dir):
        media_dir = str((Path(__file__).resolve().parents[1] / media_dir).resolve())

    app.config.update(
        SQLALCHEMY_DATABASE_URI=db_url or 'sqlite:///:memory:',
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        SECRET_KEY=os.getenv('FLASK_SECRET_KEY', 'development-only'),
        # The production frontend and API are on different sites, so the browser must
        # be allowed to send the session cookie on credentialed cross-origin requests.
        SESSION_COOKIE_SAMESITE=os.getenv('SESSION_COOKIE_SAMESITE', 'None'),
        SESSION_COOKIE_SECURE=os.getenv('SESSION_COOKIE_SECURE', 'true').lower() in {'1', 'true', 'yes', 'on'},
        SESSION_COOKIE_HTTPONLY=True,
        MEDIA_DIR=media_dir,
        MAX_CONTENT_LENGTH=int(os.getenv('MAX_UPLOAD_BYTES', 10 * 1024 * 1024)),
        USE_CLOUDINARY=bool(
            (cloudinary_url or (cloud_name and api_key and api_secret))
            and cloudinary is not None
        ),
    )
    if app.config['USE_CLOUDINARY']:
        if cloudinary_url:
            cloudinary.config(secure=True)
        else:
            cloudinary.config(
                cloud_name=cloud_name,
                api_key=api_key,
                api_secret=api_secret,
                secure=True,
            )
    if test_config:
        app.config.update(test_config)
    allowed_origins = list(dict.fromkeys([
        'http://localhost:5173',
        'https://fitzii.vercel.app',
        'https://www.fitzii.vercel.app',
        *(origin.strip() for origin in os.getenv('FRONTEND_ORIGIN', '').split(',') if origin.strip()),
    ]))

    CORS(
        app,
        resources={
            r"/api/.*": {"origins": allowed_origins},
            r"/media/.*": {"origins": allowed_origins},
        },
        supports_credentials=True,
        allow_headers=['Content-Type', 'Authorization'],
        methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    )
    db.init_app(app)
    migrate.init_app(app, db)
    Path(app.config['MEDIA_DIR']).mkdir(parents=True, exist_ok=True)

    from . import models
    from .routes import api
    with app.app_context():
        if app.config.get('TESTING') or str(app.config.get('SQLALCHEMY_DATABASE_URI', '')).startswith('sqlite'):
            db.create_all()
    app.register_blueprint(api, url_prefix='/api')

    @app.get('/media/<path:filename>')
    def media(filename):
        from flask import send_from_directory
        return send_from_directory(app.config['MEDIA_DIR'], filename)

    @app.errorhandler(413)
    def too_large(_):
        return jsonify(error={'code': 'file_too_large', 'message': 'Image must be 10 MB or smaller.'}), 413

    @app.errorhandler(SQLAlchemyError)
    def database_error(_):
        db.session.rollback()
        app.logger.exception('Database request failed')
        return jsonify(error={'code': 'database_error', 'message': 'The database request failed.'}), 500

    return app
