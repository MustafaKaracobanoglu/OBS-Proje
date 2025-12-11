# seed_data.py (ÇEŞİTLENDİRİLMİŞ DERSLER & AYRIŞTIRILMIŞ DUYURULAR)
from app import app
from models import db, Users, Roles, Departments, Professors, Students, Courses, Course_Registrations, Exam_Results, Notifications, Announcements, Exams, SystemAlerts
from flask_bcrypt import Bcrypt
import random
from datetime import datetime, timedelta

# --- AYARLAR ---
OGRENCI_SAYISI = 80   
HOCA_SAYISI = 25      
SIFRE = "password123" 

bcrypt = Bcrypt()

# --- 1. ANA SAYFA KUTUCUKLARI (SABİT BİLGİLER - SystemAlerts) ---
# Bunlar sadece Ana Sayfada renkli kutu olarak çıkar.
SABIT_BILGILER = [
    {
        "title": "📶 Kampüs Wi-Fi (Eduroam)",
        "content": "Kampüs genelinde internet erişimi için 'eduroam' ağını kullanabilirsiniz.\nKullanıcı adı: 'ogrencino@univ.edu.tr'\nŞifre: 'OBS şifreniz'.",
        "severity": "info" # Mavi
    },
    {
        "title": "🎓 Office 365 Aktivasyonu",
        "content": "Öğrencilerimiz için ücretsiz Office 365 lisansı tanımlanmıştır. Word, Excel, PowerPoint uygulamalarını portal.office.com üzerinden okul e-postanızla indirebilirsiniz.",
        "severity": "success" # Yeşil
    },
    {
        "title": "🛠️ Planlı Bakım Çalışması",
        "content": "Bu hafta sonu Cumartesi gecesi 02:00 - 05:00 saatleri arasında sunucu güncellemesi nedeniyle sisteme kısa süreli erişim sağlanamayacaktır.",
        "severity": "warning" # Sarı
    },
    {
        "title": "💳 Yemekhane Bakiye Yükleme",
        "content": "Yemekhane kartlarınıza online bakiye yükleme işlemleri artık mobil uygulama üzerinden yapılmaktadır. Kiosklar sadece nakit çalışacaktır.",
        "severity": "error" # Kırmızı
    }
]

# --- 2. GENEL DUYURULAR (Announcements - Admin) ---
# Bunlar "Duyurular" sayfasına düşer.
GENEL_DUYURULAR = [
    ("📚 Kütüphane Çalışma Saatleri", "Final haftası boyunca kütüphanemiz 7/24 hizmet verecektir. Ücretsiz çorba ikramı 23:00-01:00 arasındadır."),
    ("🌸 Bahar Şenliği Takvimi", "Bu yılki bahar şenlikleri 15-20 Mayıs tarihleri arasında kampüs stadyumunda yapılacaktır. Konser listesi yakında açıklanacaktır."),
    ("💼 Kariyer Günleri ve Staj", "Önümüzdeki hafta düzenlenecek Kariyer Günleri'ne 50'den fazla firma katılacaktır. Staj arayan öğrencilerin CV'leri ile gelmeleri önemle duyurulur."),
    ("🚌 Kampüs İçi Ring Seferleri", "Sınav döneminde yoğunluğu azaltmak adına ring seferleri 10 dakikada bir yapılacaktır."),
    ("sport Spor Takımları Seçmeleri", "Üniversite futbol ve voleybol takımları için seçmeler Cuma günü Spor Salonu'nda yapılacaktır.")
]

# --- 3. HOCA DUYURU TASLAKLARI ---
HOCA_DUYURU_BASLIKLARI = [
    ("Ders İptali Hakkında", "Arkadaşlar bugünkü dersim sağlık sorunlarım nedeniyle iptal edilmiştir. Telafi dersi haftaya yapılacaktır."),
    ("Vize Sınavı Kapsamı", "Vize sınavında ilk 4 üniteden ve derste çözdüğümüz örneklerden sorumlusunuz."),
    ("Laboratuvar Grubu Değişikliği", "A grubunun laboratuvar dersi bu hafta B204 nolu sınıfa alınmıştır."),
    ("Proje Teslim Tarihi Uzatıldı", "Gelen yoğun talep üzerine dönem projesi teslim tarihi 3 gün uzatılmıştır."),
    ("Ek Kaynak Paylaşımı", "Sınav öncesi çalışmanız için ek problemleri sisteme yükledim."),
]

# --- 4. GENİŞLETİLMİŞ DERS HAVUZU (ÇAKIŞMAYI ÖNLEMEK İÇİN) ---
BOLUMLER_VE_DERSLER = {
    "Bilgisayar Mühendisliği": [
        "Algoritmalar ve Programlama", "Veri Yapıları", "Nesne Yönelimli Programlama", "İşletim Sistemleri", 
        "Veritabanı Yönetimi", "Web Tasarım ve Programlama", "Yapay Zeka Temelleri", "Bilgisayar Ağları", 
        "Yazılım Mühendisliği", "Bilgisayar Mimarisi", "Siber Güvenlik", "Mobil Uygulama Geliştirme", 
        "Görüntü İşleme", "Doğal Dil İşleme", "Veri Madenciliği", "Bulut Bilişim", "Robotik", "Oyun Programlama"
    ],
    "Elektrik-Elektronik Müh.": [
        "Devre Teorisi I", "Devre Teorisi II", "Elektronik I", "Elektronik II", "Sinyaller ve Sistemler", 
        "Mikroişlemciler", "Elektromanyetik Alanlar", "Kontrol Sistemleri", "Güç Elektroniği", "Haberleşme Teorisi",
        "Sayısal İşaret İşleme", "Elektrik Makineleri", "Yüksek Gerilim Tekniği", "Yenilenebilir Enerji", "Antenler"
    ],
    "Endüstri Mühendisliği": [
        "Yöneylem Araştırması I", "Yöneylem Araştırması II", "Olasılık ve İstatistik", "Üretim Planlama", 
        "Kalite Kontrol", "Ergonomi", "Simülasyon", "Tesis Planlama", "Maliyet Muhasebesi", "Tedarik Zinciri Yönetimi",
        "Proje Yönetimi", "Karar Analizi", "İş Etüdü", "Sistem Analizi", "Girişimcilik"
    ],
    "Makine Mühendisliği": [
        "Statik", "Dinamik", "Mukavemet I", "Mukavemet II", "Termodinamik I", "Termodinamik II", 
        "Akışkanlar Mekaniği", "Isı Transferi", "Makine Elemanları", "İmalat Yöntemleri", "Bilgisayar Destekli Tasarım",
        "Otomatik Kontrol", "Motorlar", "Mekanizma Tekniği", "Malzeme Bilimi", "Aerodinamik"
    ],
    "İnşaat Mühendisliği": [
        "Yapı Statiği I", "Yapı Statiği II", "Zemin Mekaniği", "Betonarme I", "Betonarme II", 
        "Hidrolik", "Çelik Yapılar", "Ulaştırma Mühendisliği", "Topoğrafya", "Yapı Malzemeleri", 
        "Temel İnşaatı", "Su Kaynakları", "Deprem Mühendisliği", "Şantiye Yönetimi", "Yol Üstyapısı"
    ],
    "Mimarlık": [
        "Temel Tasarım", "Mimari Proje I", "Mimari Proje II", "Yapı Bilgisi", "Mimarlık Tarihi", 
        "Restorasyon", "Şehircilik", "İç Mekan Tasarımı", "Yapı Fiziği", "Mimari Koruma", 
        "Peyzaj Tasarımı", "Akustik", "Sürdürülebilir Mimarlık", "Bina Bilgisi", "Kentsel Tasarım"
    ]
}

# --- İSİM HAVUZU ---
ERKEK_ISIMLERI = ["Ahmet", "Mehmet", "Mustafa", "Ali", "Hüseyin", "Hasan", "İbrahim", "İsmail", "Osman", "Yusuf", "Murat", "Ömer", "Ramazan", "Halil", "Süleyman", "Abdullah", "Mahmut", "Salih", "Recep", "Fatih", "Kadir", "Emre", "Hakan", "Adem", "Kemal", "Yaşar", "Bekir", "Musa", "Metin", "Bayram", "Serkan", "Gökhan", "Burak", "Uğur", "Volkan", "Deniz", "Onur", "Oğuz", "Selçuk", "Cem"]
KADIN_ISIMLERI = ["Fatma", "Ayşe", "Emine", "Hatice", "Zeynep", "Elif", "Meryem", "Şerife", "Zehra", "Sultan", "Hanife", "Merve", "Havva", "Zeliha", "Esra", "Fadime", "Özlem", "Hacer", "Yasemin", "Hülya", "Derya", "Sevgi", "Dilek", "Gülay", "Reyhan", "Aslı", "Betül", "Büşra", "Gizem", "Kübra", "Seda", "Ebru", "Gamze", "Tuğba", "Hande", "Pınar", "Duygu", "Selin", "İrem", "Ceren"]
SOYISIMLER = ["Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir", "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek", "Polat", "Özcan", "Korkmaz", "Çakır", "Erdoğan", "Yavuz", "Can", "Acar", "Şen", "Aktaş", "Güler", "Yalçın", "Güneş", "Bozkurt", "Bulut", "Keskin", "Ünal", "Turan", "Gül", "Avcı"]
UNVANLAR = ["Prof. Dr.", "Doç. Dr.", "Dr. Öğr. Üyesi", "Öğr. Gör.", "Arş. Gör."]

def rastgele_isim():
    if random.random() > 0.5: ad = random.choice(ERKEK_ISIMLERI)
    else: ad = random.choice(KADIN_ISIMLERI)
    soyad = random.choice(SOYISIMLER)
    return ad, soyad

def email_temizle(metin):
    tr_map = str.maketrans("ğüşıöçĞÜŞİÖÇ", "gusiocGUSIOC")
    return metin.translate(tr_map).lower()

def seed_database():
    with app.app_context():
        print("🗑️  Eski veritabanı temizleniyor...")
        db.drop_all()
        print("🏗️  Tablolar yeniden oluşturuluyor...")
        db.create_all()

        hashed_password = bcrypt.generate_password_hash(SIFRE).decode('utf-8')

        print("🔑  Roller tanımlanıyor...")
        roles = {}
        for r_name in ['Admin', 'Professor', 'Student']:
            role = Roles(role_name=r_name)
            db.session.add(role)
            roles[r_name] = role
        db.session.commit()

        print("🏢  Bölümler ekleniyor...")
        dept_objs = []
        for d_name in BOLUMLER_VE_DERSLER.keys():
            dept = Departments(department_name=d_name)
            db.session.add(dept)
            dept_objs.append(dept)
        db.session.commit()

        print("👤  Admin kullanıcısı oluşturuluyor...")
        admin = Users(username="admin", email="admin@univ.edu.tr", _password=hashed_password, role_id=roles['Admin'].id)
        db.session.add(admin)
        db.session.commit()

        # --- 1. SYSTEM ALERTS (ANA SAYFA SABİT KUTULARI) ---
        print("ℹ️  Ana sayfa sabit bilgileri ekleniyor (Wifi, Yemekhane vb)...")
        for bilgi in SABIT_BILGILER:
            alert = SystemAlerts(
                title=bilgi["title"],
                content=bilgi["content"],
                severity=bilgi["severity"]
            )
            db.session.add(alert)
        db.session.commit()

        # --- 2. GENEL DUYURULAR (DUYURULAR SAYFASI İÇİN) ---
        print("📢  Genel duyurular ekleniyor (Bahar şenliği vb)...")
        for baslik, icerik in GENEL_DUYURULAR:
            ann = Announcements(title=baslik, content=icerik, author_id=admin.id)
            db.session.add(ann)
        db.session.commit()

        # --- HOCALAR VE DERSLER ---
        print(f"🎓  {HOCA_SAYISI} Akademisyen ve dersleri oluşturuluyor...")
        all_professors = []
        all_courses = []

        for dept in dept_objs:
            # Bu bölümün TÜM ders listesini al (Kopya al ki listeden sildiğimizde orijinal bozulmasın)
            ders_havuzu = list(BOLUMLER_VE_DERSLER[dept.department_name])
            random.shuffle(ders_havuzu) # Havuzu karıştır, böylece sırayla çekince rastgele gelir

            # Bölüm başına düşen hoca sayısı
            bolum_hoca_sayisi = random.randint(3, 5)
            
            for _ in range(bolum_hoca_sayisi):
                # Hoca Oluştur
                ad, soyad = rastgele_isim()
                temiz_ad = email_temizle(ad)
                temiz_soyad = email_temizle(soyad)
                base_username = f"{temiz_ad}.{temiz_soyad}"
                username = base_username
                email = f"{username}@univ.edu.tr"
                
                counter = 1
                while Users.query.filter((Users.username == username) | (Users.email == email)).first():
                    username = f"{base_username}{counter}"
                    email = f"{username}@univ.edu.tr"
                    counter += 1
                
                user = Users(username=username, email=email, _password=hashed_password, role_id=roles['Professor'].id)
                db.session.add(user)
                db.session.flush()

                prof = Professors(
                    first_name=ad, last_name=soyad, title=random.choice(UNVANLAR),
                    phone_number=f"05{random.randint(30,55)} {random.randint(100,999)} {random.randint(10,99)} {random.randint(10,99)}",
                    office_number=f"{random.choice(['A','B','C','D'])}-{random.randint(101, 399)}",
                    user_id=user.id, department_id=dept.id
                )
                db.session.add(prof)
                db.session.flush()
                all_professors.append(prof)

                # --- DERS ATAMA (HAVUZDAN ÇEKEREK) ---
                # %85 ihtimalle 1 ders, %15 ihtimalle 2 ders
                ders_sayisi = 1
                if random.random() < 0.15: ders_sayisi = 2
                
                # Havuzda ders kaldıysa ver, kalmadıysa atla
                verilecek_dersler = []
                for _ in range(ders_sayisi):
                    if ders_havuzu:
                        verilecek_dersler.append(ders_havuzu.pop()) # Listeden çıkararak al (Tekrarsız olması için)

                for ders_adi in verilecek_dersler:
                    kod_prefix = "".join([w[0] for w in dept.department_name.split()]).upper()[:3]
                    ders_kodu = f"{kod_prefix}{random.randint(100, 499)}"
                    while Courses.query.filter_by(course_code=ders_kodu).first():
                         ders_kodu = f"{kod_prefix}{random.randint(500, 999)}"

                    course = Courses(course_code=ders_kodu, course_name=ders_adi, credits=random.randint(3, 6), quota=random.randint(40, 60), department_id=dept.id, professor_id=prof.id)
                    db.session.add(course)
                    all_courses.append(course)
        
        db.session.commit()

        # --- HOCA DUYURULARI ---
        print("📢  Hocalar ders duyurusu giriyor...")
        for prof in all_professors:
            if random.random() < 0.4:
                baslik, icerik = random.choice(HOCA_DUYURU_BASLIKLARI)
                prof_courses = [c for c in all_courses if c.professor_id == prof.id]
                course_id = prof_courses[0].id if prof_courses else None
                
                if course_id:
                    ders_adi = prof_courses[0].course_name
                    ann = Announcements(title=f"{ders_adi} - {baslik}", content=icerik, author_id=prof.user_id, course_id=course_id)
                    db.session.add(ann)
        db.session.commit()

        # --- SINAV TAKVİMİ ---
        print("📅  Sınav takvimi oluşturuluyor...")
        bugun = datetime.now()
        for course in all_courses:
            vize_gun_sonra = random.randint(21, 35)
            vize_tarihi = bugun + timedelta(days=vize_gun_sonra)
            final_tarihi = vize_tarihi + timedelta(days=45)

            vize_saati = f"{random.randint(9, 16)}:00"
            final_saati = f"{random.randint(9, 16)}:00"
            
            vize_datetime = vize_tarihi.replace(hour=int(vize_saati.split(':')[0]), minute=0, second=0, microsecond=0)
            final_datetime = final_tarihi.replace(hour=int(final_saati.split(':')[0]), minute=0, second=0, microsecond=0)

            db.session.add(Exams(exam_type="Vize 1", exam_date=vize_datetime, classroom=f"D-{random.randint(101, 305)}", course_id=course.id))
            db.session.add(Exams(exam_type="Final", exam_date=final_datetime, classroom=f"AMFİ-{random.randint(1, 4)}", course_id=course.id))
        
        db.session.commit()

        # --- ÖĞRENCİLER ---
        print(f"🎒  {OGRENCI_SAYISI} Öğrenci oluşturuluyor...")
        all_students = []
        
        for i in range(1, OGRENCI_SAYISI + 1):
            yil_random = random.randint(2020, 2024)
            base_okul_no = f"{yil_random}{str(i).zfill(3)}"
            okul_no = base_okul_no
            counter = 1
            while Users.query.filter_by(username=okul_no).first():
                okul_no = f"{base_okul_no}{counter}"
                counter += 1

            ad, soyad = rastgele_isim()
            email = f"{okul_no}@univ.edu.tr"

            user = Users(username=okul_no, email=email, _password=hashed_password, role_id=roles['Student'].id)
            db.session.add(user)
            db.session.flush()

            ogrenci_bolum = random.choice(dept_objs)

            student = Students(student_id=okul_no, first_name=ad, last_name=soyad, user_id=user.id, department_id=ogrenci_bolum.id)
            db.session.add(student)
            db.session.flush()
            all_students.append(student)

            # Ders Kaydı & Notlar
            bolumun_dersleri = [c for c in all_courses if c.department_id == ogrenci_bolum.id]
            if bolumun_dersleri:
                # 4-6 arası ders alsın
                alinan_dersler = random.sample(bolumun_dersleri, k=min(len(bolumun_dersleri), random.randint(4, 6)))
                for ders in alinan_dersler:
                    reg = Course_Registrations(student_id=student.id, course_id=ders.id)
                    db.session.add(reg)
                    
                    not_v1 = random.randint(30, 100)
                    db.session.add(Exam_Results(grade=not_v1, student_id=student.id, course_id=ders.id, exam_type='Vize 1'))
                    if random.random() > 0.5:
                        not_v2 = random.randint(30, 100)
                        db.session.add(Exam_Results(grade=not_v2, student_id=student.id, course_id=ders.id, exam_type='Vize 2'))

            if all_professors:
                takip_edilenler = random.sample(all_professors, k=random.randint(0, 3))
                for hoca in takip_edilenler:
                    student.followed_professors.append(hoca)
            
            db.session.add(Notifications(user_id=user.id, message="Ders kaydınız başarıyla tamamlandı.", is_read=False))

        db.session.commit()

        print("\n" + "="*50)
        print("✅  VERİTABANI BAŞARIYLA OLUŞTURULDU!")
        print("="*50)
        print(f"🔑  Admin Giriş   : admin@univ.edu.tr  / {SIFRE}")
        if all_professors:
            hoca = all_professors[0]
            hoca_email = Users.query.get(hoca.user_id).email
            print(f"🎓  Hoca Giriş    : {hoca_email} / {SIFRE}")
        if all_students:
            ogr = all_students[0]
            ogr_email = Users.query.get(ogr.user_id).email
            print(f"🎒  Öğrenci Giriş : {ogr_email} / {SIFRE}")
        print("="*50 + "\n")

if __name__ == '__main__':
    seed_database()