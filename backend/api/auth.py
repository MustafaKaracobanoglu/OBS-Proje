from flask import request, jsonify, current_app
from . import api_blueprint
from models import Users, db
import jwt
import datetime
from datetime import timezone
from functools import wraps

@api_blueprint.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    # E-posta ve şifreyi al
    email = data.get('email')
    password = data.get('password')

    if not all([email, password]):
        return jsonify({'error': 'Eksik E-posta veya Parola'}), 400

    # Veritabanında e-postaya göre ara
    user = Users.query.filter_by(email=email).first()

    # Kullanıcı yoksa veya şifre yanlışsa
    if not user or not user.check_password(password):
        return jsonify({'error': 'Geçersiz E-posta veya Parola'}), 401
    
    # Token oluştur
    try:
        token_payload = {
            'id': user.id,
            'username': user.username,
            'role_id': user.role_id,
            'exp': datetime.datetime.now(timezone.utc) + datetime.timedelta(hours=24)
        }
        token = jwt.encode(token_payload, current_app.config['SECRET_KEY'], algorithm='HS256')
        return jsonify({'message': 'Giriş Başarılı', 'token': token}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- Token Kontrol Dekoratörleri ---

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        # Tarayıcının gönderdiği Ön Kontrol (OPTIONS) isteğine izin ver
        # Yoksa tarayıcı token olmadığı için 401 alır ve CORS hatası verir.
        if request.method == 'OPTIONS':
            return jsonify({'status': 'ok'}), 200
        # ------------------------------

        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split()[1]
        
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        try:
            data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = db.session.get(Users, data['id'])
        except Exception as e:
            return jsonify({'message': str(e)}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

def roles_required(roles):
    def wrapper(f):
        @wraps(f)
        @token_required
        def decorated_function(current_user, *args, **kwargs):
            if current_user.role.role_name not in roles:
                return jsonify({'message': 'Access forbidden'}), 403
            return f(current_user, *args, **kwargs)
        return decorated_function
    return wrapper