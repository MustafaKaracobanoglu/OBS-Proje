# Deneme amaçlı yapıldı,şuan da aktif değil.!!!
from flask import jsonify
from . import api_blueprint
from models import db, Users, Courses, Exams, Announcements, Students, Professors
from .auth import token_required

# Dashboard İstatistikleri (Sadece giriş yapmış kullanıcılar)
@api_blueprint.route('/dashboard/stats', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    
    # Genel İstatistikler (Veritabanındaki toplam sayılar)
    stats = {
        'users': Users.query.count(),
        'students': Students.query.count(),
        'professors': Professors.query.count(),
        'courses': Courses.query.count(),
        'exams': Exams.query.count(),
        'announcements': Announcements.query.count(),
        'my_followers_count': 0 # Varsayılan 0 (Admin ve Öğrenci için)
    }

    # --- ÖZEL MANTIK: Hoca ise Takipçi Sayısını Hesapla ---
    if current_user.role.role_name == 'Professor' and current_user.professor:
        # models.py'de tanımladığımız 'followers' ilişkisini kullanarak sayıyoruz
        stats['my_followers_count'] = len(current_user.professor.followers)

    return jsonify(stats)