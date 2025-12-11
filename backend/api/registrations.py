from flask import request, jsonify
from . import api_blueprint
from models import db, Course_Registrations, Students, Courses, Settings
from .auth import token_required, roles_required

# -------------------------------------------------------------------
# 1. YÖNETİMSEL İŞLEMLER (Dönem Ayarları)
# -------------------------------------------------------------------

# Dönem Kayıtlarını Aç/Kapat (Sadece Admin)
@api_blueprint.route('/registrations/period', methods=['POST'])
@roles_required(['Admin'])
def toggle_registration_period(current_user):
    data = request.get_json()
    status = data.get('status') 

    setting = Settings.query.filter_by(setting_name='registration_active').first()
    if not setting:
        setting = Settings(setting_name='registration_active', setting_value='false')
        db.session.add(setting)
    
    setting.setting_value = str(status).lower()
    
    try:
        db.session.commit()
        state = "AÇIK" if setting.setting_value == 'true' else "KAPALI"
        return jsonify({'message': f'Ders kayıt dönemi şu an: {state}', 'status': setting.setting_value})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dönem Durumunu Sorgula (Herkes)
@api_blueprint.route('/registrations/period', methods=['GET'])
@token_required
def get_registration_status(current_user):
    setting = Settings.query.filter_by(setting_name='registration_active').first()
    is_active = setting.setting_value == 'true' if setting else False
    return jsonify({'is_active': is_active})

# -------------------------------------------------------------------
# 2. ÖĞRENCİ İŞLEMLERİ (Kendi Dersini Seçme/Bırakma)
# -------------------------------------------------------------------

# Öğrencinin kendi derslerini listelemesi
@api_blueprint.route('/registrations/my-courses', methods=['GET'])
@token_required
def get_my_courses(current_user):
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Bu işlem sadece öğrenciler içindir.'}), 403
    
    student = current_user.student
    if not student:
        return jsonify({'error': 'Öğrenci kaydı bulunamadı.'}), 404

    registrations = Course_Registrations.query.filter_by(student_id=student.id).all()
    
    output = []
    for reg in registrations:
        course = Courses.query.get(reg.course_id)
        output.append({
            'registration_id': reg.id,
            'course_id': course.id,
            'course_code': course.course_code,
            'course_name': course.course_name,
            'credits': course.credits,
            'date': reg.registration_date.isoformat()
        })
    return jsonify({'my_courses': output})

# Öğrencinin KENDİSİNİN ders seçmesi
@api_blueprint.route('/registrations/enroll', methods=['POST'])
@token_required
def enroll_course(current_user):
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Sadece öğrenciler ders seçebilir.'}), 403

    # Dönem Kontrolü
    setting = Settings.query.filter_by(setting_name='registration_active').first()
    if not setting or setting.setting_value != 'true':
        return jsonify({'error': 'Ders kayıt dönemi şu an KAPALI.'}), 403

    data = request.get_json()
    course_id = data.get('course_id')
    student = current_user.student

    course = Courses.query.get(course_id)
    if not course: return jsonify({'error': 'Ders bulunamadı.'}), 404

    # Mükerrer Kayıt Kontrolü
    existing = Course_Registrations.query.filter_by(student_id=student.id, course_id=course.id).first()
    if existing:
        return jsonify({'error': 'Bu dersi zaten listenize eklediniz.'}), 409

    # Kota Kontrolü
    if course.quota <= 0:
        return jsonify({'error': 'KONTENJAN DOLU! Yer kalmadı.'}), 400

    new_reg = Course_Registrations(student_id=student.id, course_id=course.id)
    
    try:
        db.session.add(new_reg)
        course.quota -= 1 # Kotayı düş
        db.session.commit()
        return jsonify({'message': f'{course.course_code} dersi eklendi.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Öğrencinin dersi bırakması
@api_blueprint.route('/registrations/drop/<int:course_id>', methods=['DELETE'])
@token_required
def drop_course(current_user, course_id):
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Yetkisiz işlem.'}), 403

    setting = Settings.query.filter_by(setting_name='registration_active').first()
    if not setting or setting.setting_value != 'true':
        return jsonify({'error': 'Dönem kapalı, işlem yapamazsınız.'}), 403

    student = current_user.student
    reg = Course_Registrations.query.filter_by(student_id=student.id, course_id=course_id).first()
    
    if not reg:
        return jsonify({'error': 'Bu dersi zaten almıyorsunuz.'}), 404

    try:
        db.session.delete(reg)
        # Kotayı geri artır
        course = Courses.query.get(course_id)
        if course:
            course.quota += 1
            
        db.session.commit()
        return jsonify({'message': 'Ders bırakıldı.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# -------------------------------------------------------------------
# 3. ADMİN İŞLEMLERİ (Genel ve Özel Yönetim)
# -------------------------------------------------------------------

# Tüm Kayıtları Listele (Admin/Hoca)
@api_blueprint.route('/registrations', methods=['GET'])
@roles_required(['Admin', 'Professor'])
def get_all_registrations(current_user):
    registrations = Course_Registrations.query.all()
    output = []
    for reg in registrations:
        output.append({
            'id': reg.id,
            'student_id': reg.student_id,
            'course_id': reg.course_id,
            'registration_date': reg.registration_date.isoformat()
        })
    return jsonify({'registrations': output})

# Admin: Öğrenciyi Zorla Kaydetme (Genel Ekleme)
@api_blueprint.route('/registrations', methods=['POST'])
@roles_required(['Admin'])
def admin_register_student(current_user):
    data = request.get_json()
    student_id = data.get('student_id')
    course_id = data.get('course_id')

    if not all([student_id, course_id]): return jsonify({'error': 'Veri eksik'}), 400

    exists = Course_Registrations.query.filter_by(student_id=student_id, course_id=course_id).first()
    if exists: return jsonify({'error': 'Zaten kayıtlı.'}), 409

    new_reg = Course_Registrations(student_id=student_id, course_id=course_id)
    
    try:
        db.session.add(new_reg)
        # Admin eklese bile kotadan düşüyoruz (Tutarlılık için)
        course = Courses.query.get(course_id)
        if course:
            course.quota -= 1
            
        db.session.commit()
        return jsonify({'message': 'Admin yetkisiyle öğrenci kaydedildi.'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- YENİ: Admin için Belirli Bir Öğrencinin Derslerini Getir ---
@api_blueprint.route('/registrations/student/<int:student_id>', methods=['GET'])
@roles_required(['Admin'])
def get_student_courses_admin(current_user, student_id):
    registrations = Course_Registrations.query.filter_by(student_id=student_id).all()
    output = []
    for reg in registrations:
        course = Courses.query.get(reg.course_id)
        output.append({
            'registration_id': reg.id,
            'course_id': course.id,
            'course_code': course.course_code,
            'course_name': course.course_name,
            'credits': course.credits
        })
    return jsonify({'student_courses': output})

# --- YENİ: Admin için Öğrencinin Dersini Sil ---
@api_blueprint.route('/registrations/student/<int:student_id>/drop/<int:course_id>', methods=['DELETE'])
@roles_required(['Admin'])
def admin_drop_course(current_user, student_id, course_id):
    reg = Course_Registrations.query.filter_by(student_id=student_id, course_id=course_id).first()
    
    if not reg:
        return jsonify({'error': 'Kayıt bulunamadı.'}), 404

    try:
        db.session.delete(reg)
        # Kotayı geri artır
        course = Courses.query.get(course_id)
        if course:
            course.quota += 1
            
        db.session.commit()
        return jsonify({'message': 'Ders admin tarafından silindi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500