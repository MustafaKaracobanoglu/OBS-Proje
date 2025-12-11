from flask import Flask, send_from_directory, jsonify
from models import db, bcrypt
from api import api_blueprint
from flask_swagger_ui import get_swaggerui_blueprint
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)

# --- CORS AYARLARI ---
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# --- DOSYA YÜKLEME AYARLARI ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'static', 'uploads')

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # 16 MB Limit

# --- VERİTABANI AYARLARI (DOCKER & LOCAL HİBRİT YAPISI) ---

# 1. Önce Docker ortam değişkenine bak (DATABASE_URL)
# 2. Yoksa, varsayılan olarak Localhost ayarını kullan
database_url = os.environ.get('DATABASE_URL')

if not database_url:
    # Docker yoksa bu çalışır (yerel ayarın)
    database_url = 'postgresql://postgres:1234@localhost:5432/akademik_yonetim'
    print("⚠️  Docker ortamı algılanmadı, Localhost veritabanına bağlanılıyor...")
else:
    print("🐳 Docker ortamı algılandı, Konteyner veritabanına bağlanılıyor...")

# Bazı sistemlerde 'postgres://' gelebilir, SQLAlchemy 'postgresql://' ister
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = database_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'sifreleme_icin_cok_gizli_bir_anahtar'

# Uzantıları Başlat
db.init_app(app)
bcrypt.init_app(app)

# Blueprint kaydı: Tüm API rotaları /api ile başlar
app.register_blueprint(api_blueprint, url_prefix='/api')

# --- SWAGGER (API DOKÜMANTASYONU) ---
SWAGGER_URL = '/api/docs'
API_URL = '/static/swagger.json'
swaggerui_blueprint = get_swaggerui_blueprint(
    SWAGGER_URL, API_URL, config={'app_name': "Akademik Yönetim Sistemi"}
)
app.register_blueprint(swaggerui_blueprint, url_prefix=SWAGGER_URL)

# ==================================================================
# --- DOSYA SUNMA ROTALARI ---
# ==================================================================

# 1. GÖRÜNTÜLEME ROTASI (Örn: Profil resmi göstermek için)
@app.route('/static/uploads/<path:filename>')
def serve_upload(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# 2. ZORLA İNDİRME ROTASI (Örn: Ders materyali indirmek için)
@app.route('/api/download/<path:filename>')
def force_download_file(filename):
    secure_name = secure_filename(filename)
    return send_from_directory(
        app.config['UPLOAD_FOLDER'], 
        secure_name, 
        as_attachment=True 
    )

# Diğer statik dosyalar (Swagger vb. için)
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

# ==================================================================

@app.route('/')
def home():
    return jsonify({
        "message": "API Sistemleri Çalışıyor.",
        "docs": "/api/docs adresinden dokümantasyona erişebilirsiniz.",
        "status": "active"
    })

if __name__ == '__main__':
    with app.app_context():
        try:
            # Tabloları oluştur (Yoksa)
            db.create_all()
            print(" Veritabanı bağlantısı ve tablo kontrolü başarılı.")
        except Exception as e:
            print(f" DB Hatası: {e}")
            
    # host='0.0.0.0' Docker konteynerinin dışarıdan erişilmesi için şarttır.
    app.run(debug=True, host='0.0.0.0', port=5000)