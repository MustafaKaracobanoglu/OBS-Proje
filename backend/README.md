🎓 OBS - Öğrenci Bilgi Sistemi (Backend API)

Bu proje, Öğrenci Bilgi Sistemi'nin sunucu tarafını (Server-side) oluşturan, Python ve Flask ile geliştirilmiş kapsamlı bir RESTful API servisidir. Frontend uygulamasına veri sağlayan bu sistem; veritabanı yönetimi, kimlik doğrulama, yetkilendirme ve iş mantığını (Business Logic) barındırır.
🚀 Proje Hakkında

OBS Backend, ölçeklenebilir ve modüler bir yapıda tasarlanmıştır. SQLAlchemy ORM kullanılarak ilişkisel veri tabanı yönetimi sağlanır. Güvenlik, JWT (JSON Web Token) standardı ile sağlanmış olup, Admin, Professor ve Student rolleri için özelleştirilmiş erişim kontrolleri (RBAC) içerir.
🔥 Öne Çıkan Teknik Özellikler

    JWT Kimlik Doğrulama: Stateless (durumsuz) oturum yönetimi için güvenli token tabanlı doğrulama.

    Rol Tabanlı Erişim (RBAC): @roles_required(['Admin']) gibi dekoratörler (Decorators) ile endpoint seviyesinde yetki kontrolü.

    ORM (Object Relational Mapping): SQL sorguları yerine Python sınıfları ile veritabanı yönetimi (SQLAlchemy).

    Dosya Yönetimi: Duyurular için güvenli dosya yükleme (werkzeug.utils.secure_filename) ve sunma mekanizması.

    Sanal Alanlar (Relationships): Öğrenci-Ders, Hoca-Ders ve Takipçi ilişkilerinin veritabanı seviyesinde yönetimi.

    Gelişmiş Sorgular: Transkript hesaplama ve dashboard istatistikleri için optimize edilmiş sorgular.

🛠️ Teknoloji Yığını

Proje, Python ekosisteminin güçlü ve modern kütüphanelerini kullanır:
Kategori	Teknoloji / Kütüphane	Kullanım Amacı
Dil	Python 3.9+	Ana Programlama Dili
Framework	Flask	Web Çatısı ve API Yönetimi
Database	SQLAlchemy	Veritabanı Modelleri ve ORM
Auth	PyJWT	Token Oluşturma ve Doğrulama
Utils	Werkzeug	Güvenlik ve Dosya İşlemleri
CORS	Flask-CORS	Cross-Origin Resource Sharing (Frontend izni)
Docs	Swagger / OpenAPI	API Dokümantasyonu
⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda ayağa kaldırmak için aşağıdaki adımları takip edin.
1. Ön Hazırlık

    Python 3.x yüklü olmalıdır.

    (Opsiyonel) PostgreSQL veya MySQL (Varsayılan olarak SQLite kullanır).

2. Sanal Ortam (Virtual Environment) Oluşturma

Bağımlılıkları izole etmek için bir sanal ortam oluşturun ve aktif edin:

Windows:
Bash

python -m venv venv
venv\Scripts\activate

Mac/Linux:
Bash

python3 -m venv venv
source venv/bin/activate

3. Bağımlılıkları Yükleme

Gerekli kütüphaneleri requirements.txt dosyasından yükleyin:
Bash

pip install -r requirements.txt

(Eğer requirements.txt yoksa: pip install flask flask-sqlalchemy flask-cors pyjwt)
4. Veritabanını Oluşturma

Veritabanı tablolarını ve ilk admin kullanıcısını oluşturmak için (proje yapısına göre):
Bash

python app.py
# Veya Flask shell üzerinden:
# flask shell
# >>> from models import db
# >>> db.create_all()

5. Sunucuyu Başlatma

API sunucusunu geliştirme modunda başlatın:
Bash

python app.py
# Veya: flask run

Sunucu varsayılan olarak http://127.0.0.1:5000 adresinde çalışacaktır.

İşte 2. ve Son Bölüm (Proje Yapısı, Veritabanı Modelleri, API Özetleri ve Güvenlik).

Bunu kopyalayıp Backend klasörünüzdeki README.md dosyasının en sonuna (önceki kısmın bittiği yere) yapıştırın.

📂 Proje Yapısı

Proje, Flask Blueprint yapısı kullanılarak modüler hale getirilmiştir. Her işlevsel parça (Dersler, Sınavlar, Auth) kendi dosyasına ayrılmıştır.
Bash

backend/
├── api/
│   ├── __init__.py      # Blueprint tanımları ve kayıtları
│   ├── alerts.py        # Sistem duyuruları (Admin dashboard)
│   ├── announcements.py # Dosya yüklemeli genel duyurular
│   ├── auth.py          # Login ve Decorators (token_required)
│   ├── courses.py       # Ders CRUD ve listeleme işlemleri
│   ├── departments.py   # Bölüm yönetimi
│   ├── exams.py         # Sınav takvimi ve Not/Transkript
│   ├── followers.py     # Hoca takip sistemi
│   ├── notifications.py # Bildirim okuma/listeleme
│   ├── professors.py    # Akademisyen yönetimi (User + Prof)
│   ├── profile.py       # Profil görüntüleme ve şifre değiştirme
│   ├── registrations.py # Ders kayıt dönemi ve seçme/bırakma
│   ├── students.py      # Öğrenci yönetimi (User + Student)
│   └── users.py         # Genel kullanıcı işlemleri
├── static/
│   └── uploads/         # Yüklenen duyuru dosyalarının tutulduğu klasör
├── app.py               # Uygulama giriş noktası ve konfigürasyon
├── models.py            # SQLAlchemy Veritabanı Modelleri
├── requirements.txt     # Python bağımlılıkları
└── swagger.json         # API Dokümantasyon dosyası

🗄️ Veritabanı Modelleri

Sistem ilişkisel bir veritabanı yapısı üzerine kuruludur (models.py). Temel tablolar şunlardır:

    Users: Tüm kullanıcıların (Admin, Hoca, Öğrenci) giriş bilgileri (email, hashlenmiş şifre, rol).

    Roles: Yetki seviyeleri (1: Admin, 2: Professor, 3: Student).

    Students & Professors: Users tablosuna One-to-One bağlı detay profilleri.

    Departments: Akademik birimler.

    Courses: Ders bilgileri, kredi, kota ve sorumlu hoca.

    Course_Registrations: Öğrenci-Ders eşleşmesi (Many-to-Many).

    Exams & Exam_Results: Sınav takvimi ve öğrencilerin notları.

    SystemAlerts & Announcements: Duyurular ve uyarılar.

    Notifications: Kullanıcıya özel bildirimler.

🔐 Güvenlik ve Kimlik Doğrulama

API güvenliği JWT (JSON Web Token) ile sağlanır.

    Token Alma: /api/login endpoint'ine geçerli email/şifre ile istek atıldığında sunucu imzalı bir token döner.

    Erişim: Korumalı endpoint'lere istek atarken bu token Header'da gönderilmelidir: Authorization: Bearer <TOKEN>

    Dekoratörler: Kod içerisinde erişim kontrolleri şu şekilde yapılır:

        @token_required: Sadece giriş yapmış kullanıcılar erişebilir.

        @roles_required(['Admin']): Sadece belirtilen role sahip kullanıcılar erişebilir.

📡 API Uç Noktaları (Özet)

Aşağıda sistemdeki temel endpoint grupları listelenmiştir. Detaylı parametreler için kaynak kodlara veya Swagger dokümanına bakınız.
🔑 Kimlik Doğrulama

    POST /api/login - Giriş yap ve Token al.

👤 Kullanıcı İşlemleri

    GET /api/profile - Kendi profilini gör.

    POST /api/profile/change-password - Şifre değiştir.

    POST /api/students - Yeni öğrenci ekle (Admin).

    POST /api/admin/professors - Yeni hoca ekle (Admin).

📚 Akademik İşlemler

    GET /api/courses - Dersleri listele.

    POST /api/registrations/enroll - Ders seç (Öğrenci).

    GET /api/exams - Sınav takvimini gör.

    POST /api/exam_results - Not girişi yap (Hoca).

    GET /api/exam_results/my-grades - Transkript görüntüle (Öğrenci).

📢 İletişim

    GET /api/announcements - Duyuruları listele.

    POST /api/followers/toggle/<id> - Hocayı takip et/bırak.

    GET /api/notifications - Bildirimleri gör.

📄 Swagger API Dokümantasyonu

Proje içerisinde hazır bir swagger.json dosyası bulunmaktadır. API'yi görsel olarak test etmek için:

    Swagger Editor adresine gidin.

    Dosya -> Import File diyerek projedeki swagger.json dosyasını yükleyin.

    Tüm endpoint'leri interaktif olarak görebilir ve test edebilirsiniz.

🐳 Docker ve PostgreSQL ile Çalıştırma

Proje, veritabanı (PostgreSQL 15) ve uygulama sunucusunu (Flask) tek bir komutla ayağa kaldırmak için docker-compose yapısını kullanır.
1. Servisleri Başlatma

Terminali backend dizininde açın ve şu komutu girin:
Bash

docker-compose up --build

Bu komut sırasıyla şunları yapar:

    db: PostgreSQL veritabanı servisini başlatır (5432 portunda).

    web: Python ortamını kurar ve Flask uygulamasını başlatır (5000 portunda).

    bağlantı: web servisi, DATABASE_URL ortam değişkenini kullanarak db servisine otomatik bağlanır.

2. Varsayılan Veritabanı Bilgileri

docker-compose.yml dosyasında tanımlı olan varsayılan kimlik bilgileri şunlardır:
Parametre	Değer
Host	localhost (Konteyner içi: db)
Port	5432
Kullanıcı	postgres
Şifre	1234
Veritabanı	akademik_yonetim

(Veriler postgres_data isimli Docker volume üzerinde kalıcı olarak saklanır.)

🌱 Test Verileri (Seed Data)

Sistem ilk ayağa kalktığında veritabanı boştur. Örnek verileri (Hocalar, Öğrenciler, Dersler) yüklemek için şu adımı izleyin:
Verileri Yükleme Komutu

Uygulama Docker üzerinde çalışırken, yeni bir terminal açın ve şu komutu girin:
Bash

docker-compose exec web python seed_data.py

Bu komut:

    Mevcut tabloları temizler (drop_all).

    Tabloları yeniden oluşturur.

    Admin, Akademisyen ve Öğrenci hesaplarını oluşturur.

🔑 Giriş Bilgileri (Seed Sonrası)

Tüm kullanıcılar için ortak şifre: password123
Rol	Email (Kullanıcı Adı)
Admin	admin@uni.edu.tr
Hoca	ahmet.yilmaz@uni.edu.tr
Öğrenci	ogrenci1@uni.edu.tr
📝 Dosya Yapılandırması

Dockerfile (Python 3.11 Slim):
Dockerfile

FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["flask", "run", "--host", "0.0.0.0"]

docker-compose.yml (Servisler):

    db: Postgres 15 imajı, kalıcı veri alanı (volume) tanımlı.

    web: Flask uygulaması, veritabanı başlamadan çalışmaz (depends_on).

Lisans

Bu proje eğitim ve geliştirme amaçlı hazırlanmıştır. © 2025 Tüm Hakları Saklıdır.