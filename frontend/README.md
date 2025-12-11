🎓 OBS - Öğrenci Bilgi Sistemi (Frontend)

Bu proje, modern web teknolojileri kullanılarak geliştirilmiş, kapsamlı bir Üniversite Yönetim Sistemi ön yüzüdür. Yönetici, Akademisyen ve Öğrenci rollerini tek bir çatı altında toplayan, React ve Material UI tabanlı, Responsive (Mobil Uyumlu) bir SPA (Single Page Application) uygulamasıdır.
🚀 Proje Hakkında

OBS Frontend, kullanıcı deneyimini (UX) ön planda tutarak tasarlanmıştır. Backend (Flask API) ile JWT (JSON Web Token) üzerinden güvenli haberleşir. Sistem; ders kayıtlarından sınav takvimine, anlık bildirimlerden dosya paylaşımlı duyurulara kadar bir üniversitenin ihtiyaç duyduğu temel modülleri içerir.

🔥 Öne Çıkan Teknik Özellikler

    Rol Tabanlı Güvenlik (RBAC): ProtectedRoute bileşeni sayesinde sayfalar sadece yetkili rollere (Admin, Hoca, Öğrenci) gösterilir.

    Canlı Bildirim Sistemi: Öğrenciler için "Long Polling" mekanizması ile (her 10 saniyede bir) arka planda yeni bildirim kontrolü yapılır.

    Excel Entegrasyonu: xlsx kütüphanesi kullanılarak Öğrenci Listeleri, Not Çizelgeleri ve Yoklama Listeleri Excel formatında indirilebilir.

    Akıllı Ders Kayıt: Dönem kontrolü, kota takibi ve "Sticky" (yapışkan) sepet görünümü ile hatasız ders seçimi.

    Global Geri Bildirim: Tüm hata ve başarı mesajları, Context API üzerinden yönetilen merkezi bir Snackbar (Toast) ile gösterilir.

🛠️ Teknoloji Yığını

Proje, endüstri standardı kütüphaneler ve modern React pratikleri ile inşa edilmiştir:
Kategori	Teknoloji / Kütüphane	Kullanım Amacı
Core	React 18	UI Kütüphanesi
Routing	React Router DOM v6	Sayfa Yönlendirme ve Guard Yapısı
UI Framework	Material UI (MUI)	Hazır Bileşenler ve Tema Sistemi
HTTP Client	Axios	API İstekleri ve Interceptors
Data Export	SheetJS (xlsx)	Excel Raporlama
State Mgmt	React Context API	Global Bildirim Yönetimi
Icons	MUI Icons Material	İkon Seti
📱 Modüller ve Yetenekler

Sistemdeki yetkiler Admin (1), Akademisyen (2) ve Öğrenci (3) rollerine göre ayrıştırılmıştır.

1. Yönetici (Admin) Paneli

    Ders Yönetimi: Yeni ders açma, kredi/kota belirleme, hoca atama.

    Dönem Kontrolü: Tek tuşla ("Master Switch") ders kayıt dönemini tüm okul için açıp kapatma.

    Kullanıcı Yönetimi: Akademisyen ve Öğrenci ekleme/silme/düzenleme.

    Sistem Uyarıları: Dashboard üzerinden tüm kullanıcıların göreceği renk kodlu (Info/Warning/Error) duyurular yayınlama.

    Hiyerarşi: Bölüm (Departman) oluşturma ve akademisyen transferleri.

2. Akademisyen Paneli

    Derslerim: Sadece kendi verdiği dersleri ve kayıtlı öğrencileri görüntüleme.

    Not Girişi: Satır bazlı odaklanma (Focus Mode) ile Vize/Final/Büt notlarını girme ve kaydetme.

    Raporlama: Tek tıkla "Not Listesi" ve "Yoklama Listesi"ni Excel olarak indirme.

    Duyuru: Ders ile ilgili dosya ekli duyuru paylaşma.

3. Öğrenci Paneli

    Ders Seçimi: Açık dönemlerde, kota kontrolü dahilinde ders ekleme/bırakma. (Sağ panelde anlık kredi takibi).

    Transkript: Harf notuna göre renklendirilmiş (Yeşil/Sarı/Kırmızı) not dökümü.

    Akademik Takip: Hocaları takip etme ve onlar duyuru paylaştığında anlık bildirim alma.

    Sınav Takvimi: Sınav tarih, saat ve derslik bilgilerini görüntüleme.

⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:
1. Gereksinimler

    Node.js (v16 veya üzeri)

    Backend servisinin (Flask) http://127.0.0.1:5000 portunda çalışıyor olması.

2. Bağımlılıkları Yükle

Proje klasöründe terminali açın ve gerekli paketleri yükleyin:

npm install
# Veya yarn kullanıyorsanız:
yarn install

3. Uygulamayı Başlat

Geliştirme sunucusunu ayağa kaldırın:

npm start
# Vite kullanıyorsanız: npm run dev

Uygulama varsayılan olarak http://localhost:3000 (veya Vite için 5173) adresinde açılacaktır.

📂 Proje Yapısı

Proje, bakımı kolay ve ölçeklenebilir bir klasör yapısına sahiptir:

src/
├── components/
│   ├── Navbar.jsx       # Rol tabanlı menü, Bildirim Badge'i ve Mobil Drawer
│   └── Footer.jsx       # Responsive alt bilgi alanı
├── context/
│   └── ToastContext.jsx # Global bildirim (Snackbar) yönetimi
├── pages/
│   ├── Login.jsx        # Giriş ekranı ve Token işlemleri
│   ├── Home.jsx         # Dashboard ve Admin Sistem Uyarıları
│   ├── Duyurular.jsx    # Dosya ekli duyuru listesi ve yönetimi
│   ├── DersSecimi.jsx   # Dönem/Kota kontrollü ders kayıt ekranı
│   ├── Sinavlar.jsx     # Sınav takvimi, tarih/saat ayrımı ve derslikler
│   ├── Notlarim.jsx     # Renkli harf notları ile öğrenci transkripti
│   ├── Ogrenciler.jsx   # Admin ve Hoca için çift arayüzlü öğrenci yönetimi
│   ├── Akademisyenler.jsx # Admin için akademisyen CRUD işlemleri
│   ├── Bolumler.jsx     # Bölüm ekleme/silme ve Akademisyen atama
│   ├── AkademikKadro.jsx # Öğrenciler için hoca takip listesi
│   ├── AkademisyenDetay.jsx # Hoca profil detayı (Kartvizit görünümü)
│   ├── Profil.jsx       # Güvenlik ve kişisel bilgi ekranı
│   ├── Welcome.jsx      # Karşılama (Landing) sayfası
│   └── NotFound.jsx     # 404 Hata sayfası
├── services/
│   └── api.js           # Tüm Backend istekleri ve Axios yapılandırması
├── utils/
│   └── hash.js          # URL güvenliği için ID şifreleme yardımcıları
├── App.js               # Route tanımları ve ProtectedRoute (Güvenlik Duvarı)
├── theme.js             # MUI Tema özelleştirmeleri
└── main.jsx             # Uygulama giriş noktası

🔐 Rol ve Yetki Matrisi

Sistemdeki yetkiler aşağıdaki hiyerarşiye göre dağıtılmıştır. Navbar ve ProtectedRoute bu ID'lere göre çalışır.
Modül	Yönetici (Admin - 1)	Akademisyen (2)	Öğrenci (3)
Sistem Uyarıları	Ekle / Sil / Düzenle	Görüntüle	Görüntüle
Duyurular	Tümünü Yönet	Kendi Duyurusunu Yönet	Görüntüle / İndir
Ders İşlemleri	Açma / Kapama / Dönem Ayarı	Kendi Dersini Görme	Seçme / Bırakma
Öğrenci Yönetimi	Ekle / Sil / Düzenle / Ders Silme	Not Girişi / Listeleme	-
Sınav Takvimi	Planlama / Düzenleme	Görüntüle	Görüntüle
Bölüm & Kadro	Ekle / Sil / Transfer	-	Hoca Takip Etme

🔌 API Entegrasyonu ve İpuçları

Frontend, src/services/api.js dosyası üzerinden Backend ile konuşur.
1. Base URL Ayarı

API adresi api.js dosyasında şu şekilde tanımlıdır:

const BASE_URL = 'http://127.0.0.1:5000/';

2. Otomatik Token (Interceptor)

Giriş başarılı olduğunda sunucudan dönen JWT, localStorage'a kaydedilir. Axios Interceptor sayesinde sonraki her isteğin başlığına otomatik olarak eklenir:

// api.js içindeki yapılandırma
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Backend 'Bearer ' formatını bekler
    config.headers.Authorization = `Bearer ${token}`; 
  }
  return config;
});

⚠️ Kritik Hata Çözümü: Türkçe Karakter Sorunu

Eğer API testlerinde veya konsolda "Turkish character... value 351" hatası alırsanız veya 401 Unauthorized dönerse;

    Sorun: Token header'a eklenirken JSON objesi { "token": "..." } olarak gönderiliyordur.

    Çözüm: Token'ın sadece String (eyJ...) olarak gönderildiğinden emin olun. Projedeki Login.jsx bu işlemi doğru şekilde yapar: localStorage.setItem('token', data.token);

🎨 Tasarım Detayları

Proje, kurumsal ve modern bir görünüm için özelleştirilmiş Material UI teması kullanır.

    Ana Renk (Primary): Lacivert (#1a237e) - Güven ve ciddiyet.

    İkincil Renk (Secondary): Turuncu/Amber tonları - Vurgu ve aksiyon butonları.

    Arka Plan: Açık Gri (#f4f6f8) - Göz yormayan modern zemin.

    Yazı Tipi: Inter font ailesi ile yüksek okunabilirlik.

    Geri Bildirim: Kullanıcı bir işlem yaptığında (örn: Ders Ekleme), sağ altta ToastContext ile anlık bilgi mesajı verilir.

Lisans

Bu proje eğitim ve geliştirme amaçlı hazırlanmıştır. © 2025 Tüm Hakları Saklıdır.