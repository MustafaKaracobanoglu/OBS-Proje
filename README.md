🎓 OBS - Öğrenci Bilgi Sistemi 

Bu depo (repository), Öğrenci Bilgi Sistemi projesinin hem Backend hem de Frontend kodlarını içeren ana proje dizinidir. Proje, konteyner mimarisi (Docker) kullanılarak tek komutla çalıştırılabilir.

🚀 Proje Mimarisi

Proje iki ana servisten oluşur:

    Backend: Python (Flask) ve PostgreSQL veritabanı. REST API servislerini sağlar.

    Frontend: React ve Material UI. Kullanıcı arayüzünü sağlar.

Servis	Teknoloji	Konum	Detaylı Dokümantasyon
Backend	Flask, SQLAlchemy, JWT	/backend	Backend README İncele
Frontend	React, MUI, Axios	/frontend	Frontend README İncele
Database	PostgreSQL 15	Docker	-

🐳 Docker ile Hızlı Kurulum (Önerilen)

Projeyi yerel ortamınızda en hızlı şekilde ayağa kaldırmak için Docker kullanmanız önerilir.
1. Gereksinimler

    Bilgisayarınızda Docker Desktop yüklü ve çalışıyor olmalıdır.

2. Kurulum ve Başlatma

Terminali bu ana klasörde (OBS-Proje/) açın ve şu komutu girin:

docker-compose up --build

Bu işlem internet hızınıza bağlı olarak birkaç dakika sürebilir. İşlem bittiğinde:

    Frontend (Web Arayüzü): http://localhost:3000 (veya 5173)

    Backend (API): http://localhost:5000

    API Dokümantasyonu: http://localhost:5000/api/docs

adreslerinden erişilebilir olacaktır.

🌱 Test Verilerini Yükleme (Seed)

Sistem ilk açıldığında veritabanı boş olacaktır. Örnek verileri (Admin, Hoca, Öğrenci, Dersler) yüklemek için, Docker çalışırken yeni bir terminal açıp şu komutu girin:
Bash

docker-compose exec web python seed_data.py

🔑 Varsayılan Giriş Bilgileri

Tüm test kullanıcıları için şifre: password123

    Yönetici (Admin): admin@uni.edu.tr

    Akademisyen: ahmet.yilmaz@uni.edu.tr

    Öğrenci: ogrenci1@uni.edu.tr

📂 Klasör Yapısı

OBS-Proje/
├── backend/            # API ve Veritabanı kodları
│   ├── app.py
│   ├── models.py
│   └── ...
├── frontend/           # React arayüz kodları
│   ├── src/
│   ├── public/
│   └── ...
├── docker-compose.yml  # Docker servis yapılandırması
└── README.md           # Ana proje dokümantasyonu (Bu dosya)

Lisans

Bu proje eğitim ve geliştirme amaçlı hazırlanmıştır. © 2025 Tüm Hakları Saklıdır.