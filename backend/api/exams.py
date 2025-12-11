from flask import request, jsonify
from . import api_blueprint
from models import db, Exams, Exam_Results, Courses, Students, Course_Registrations
from .auth import token_required, roles_required
from datetime import datetime

# -------------------------------------------------------------------
# 1. SINAV TAKVİMİ YÖNETİMİ (Sadece Duyuru Amaçlı)
# -------------------------------------------------------------------

# Tüm sınavları listeleme (Role ve Bölüme Göre Filtreli)
@api_blueprint.route('/exams', methods=['GET'])
@token_required
def get_all_exams(current_user):
    # SENARYO 1: ÖĞRENCİ İSE (Sadece Kendi Bölümü)
    if current_user.role.role_name == 'Student':
        student = current_user.student
        if not student:
            return jsonify({'exams': []})
            
        # Join: Sadece öğrencinin bölümüne ait derslerin sınavlarını getir
        exams = db.session.query(Exams).join(Courses).filter(
            Courses.department_id == student.department_id,
            Exams.is_visible == True # Sadece görünür olanlar
        ).all()

    # SENARYO 2: ADMIN veya HOCA İSE (Hepsi)
    else:
        exams = Exams.query.filter_by(is_visible=True).all()

    output = []
    for exam in exams:
        course = Courses.query.get(exam.course_id)
        
        prof_name = "-"
        course_prof_user_id = None
        if course and course.professor:
            course_prof_user_id = course.professor.user_id
            prof_name = f"{course.professor.title} {course.professor.first_name} {course.professor.last_name}"

        output.append({
            'id': exam.id,
            'exam_type': exam.exam_type,
            # Tarihi ISO formatında gönderiyoruz (2025-05-12T14:30:00)
            'exam_date': exam.exam_date.isoformat() if exam.exam_date else None,
            'exam_time': exam.exam_date.strftime('%H:%M') if exam.exam_date else None, # Saat Ayrıldı
            'classroom': exam.classroom, 
            'course_id': exam.course_id,
            'course_name': course.course_name if course else "Bilinmiyor",
            'professor_name': prof_name,
            'course_prof_user_id': course_prof_user_id
        })
    return jsonify({'exams': output})

# Yeni bir sınav takvimi oluşturma (Admin ve Professor)
@api_blueprint.route('/exams', methods=['POST'])
@roles_required(['Admin', 'Professor'])
def create_exam(current_user):
    data = request.get_json()
    exam_type = data.get('exam_type')
    exam_date = data.get('exam_date') # Gelen format: "2025-05-12T14:30"
    course_id = data.get('course_id')
    classroom = data.get('classroom') # YENİ: Derslik bilgisini al

    if not all([exam_type, exam_date, course_id]):
        return jsonify({'error': 'Eksik bilgi.'}), 400
    
    course = Courses.query.get(course_id)
    if not course:
        return jsonify({'error': 'Ders bulunamadı'}), 404

    # Hoca Kontrolü (Sadece kendi dersine ekleyebilir)
    if current_user.role.role_name == 'Professor':
        if not course.professor_id or course.professor_id != current_user.professor.id:
            return jsonify({'error': 'Yetkisiz İşlem!'}), 403

    # Tarih Formatlama
    try:
        # Frontend'den gelen string'i datetime objesine çeviriyoruz
        # Örnek format: '2025-05-12T14:30'
        # Eğer saniye yoksa %S eklemiyoruz
        if len(exam_date) > 16: # Saniye varsa
             formatted_date = datetime.strptime(exam_date, '%Y-%m-%dT%H:%M:%S')
        else:
             formatted_date = datetime.strptime(exam_date, '%Y-%m-%dT%H:%M')
    except ValueError:
        return jsonify({'error': 'Tarih formatı geçersiz.'}), 400

    new_exam = Exams(
        exam_type=exam_type,
        exam_date=formatted_date,
        course_id=course_id,
        classroom=classroom 
    )
    
    try:
        db.session.add(new_exam)
        db.session.commit()
        return jsonify({'message': 'Sınav takvime eklendi.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Sınav Bilgilerini Güncelleme (Sadece Admin)
@api_blueprint.route('/exams/<int:exam_id>', methods=['PUT'])
@roles_required(['Admin'])
def update_exam(current_user, exam_id):
    exam = Exams.query.get_or_404(exam_id)
    data = request.get_json()

    if 'exam_type' in data: exam.exam_type = data['exam_type']
    if 'classroom' in data: exam.classroom = data['classroom'] 
    
    if 'exam_date' in data: 
        try:
            exam.exam_date = datetime.strptime(data['exam_date'], '%Y-%m-%dT%H:%M')
        except:
            pass # Format hatası varsa eski tarih kalsın veya hata döndür

    try:
        db.session.commit()
        return jsonify({'message': 'Sınav güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Sınav Silme (Soft Delete / Gizleme)
@api_blueprint.route('/exams/<int:exam_id>', methods=['DELETE'])
@roles_required(['Admin'])
def delete_exam(current_user, exam_id):
    exam = Exams.query.get_or_404(exam_id)
    try:
        # takvim geçmişini korumak için soft delete (gizleme) yapıyoruz.
        exam.is_visible = False 
        
        db.session.commit()
        return jsonify({'message': 'Sınav takvimden kaldırıldı.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# -------------------------------------------------------------------
# 2. NOT (SONUÇ) YÖNETİMİ (BAĞIMSIZ SİSTEM)
# -------------------------------------------------------------------

# Derse Not Girme (Sınav Takviminden Bağımsız)
@api_blueprint.route('/exam_results', methods=['POST'])
@roles_required(['Admin', 'Professor'])
def add_exam_result(current_user):
    data = request.get_json()
    student_id = data.get('student_id')
    course_id = data.get('course_id')   # <-- Derse not giriyoruz
    exam_type = data.get('exam_type')   # <-- 'Vize 1', 'Final' vb.
    grade = data.get('grade')
    
    if not all([student_id, course_id, exam_type, grade]):
        return jsonify({'error': 'Eksik bilgiler.'}), 400

    # Hoca Kontrolü
    if current_user.role.role_name == 'Professor':
        course = Courses.query.get(course_id)
        if not course.professor_id or course.professor_id != current_user.professor.id:
             return jsonify({'error': 'Yetkisiz İşlem!'}), 403

    # Kayıt var mı? (Varsa güncelle, yoksa ekle)
    existing = Exam_Results.query.filter_by(
        student_id=student_id, 
        course_id=course_id, 
        exam_type=exam_type
    ).first()
    
    if existing:
        existing.grade = grade
        msg = "Not güncellendi."
    else:
        new_res = Exam_Results(
            student_id=student_id, 
            course_id=course_id, 
            exam_type=exam_type, 
            grade=grade
        )
        db.session.add(new_res)
        msg = "Not kaydedildi."

    try:
        db.session.commit()
        return jsonify({'message': msg}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# -------------------------------------------------------------------
# 3. ÖĞRENCİ TRANSKRİPTİ
# -------------------------------------------------------------------

def calculate_letter_grade(average):
    if average >= 90: return "AA"
    elif average >= 85: return "BA"
    elif average >= 80: return "BB"
    elif average >= 75: return "CB"
    elif average >= 70: return "CC"
    elif average >= 65: return "DC"
    elif average >= 60: return "DD"
    elif average >= 50: return "FD"
    else: return "FF"

@api_blueprint.route('/exam_results/my-grades', methods=['GET'])
@token_required
def get_my_grades(current_user):
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Sadece öğrenciler.'}), 403

    student = current_user.student
    
    # Öğrencinin aldığı TÜM dersleri çek
    registrations = Course_Registrations.query.filter_by(student_id=student.id).all()
    
    transcript = []

    for reg in registrations:
        course = Courses.query.get(reg.course_id)
        
        # Bu derse ait notları çek (Takvimden bağımsız)
        results = Exam_Results.query.filter_by(student_id=student.id, course_id=course.id).all()
        
        grades = {'Vize 1': '-', 'Vize 2': '-', 'Final': '-', 'Büt': '-'}
        
        vize1_score = 0
        vize2_score = 0
        final_score = 0
        
        has_vize1 = False
        has_vize2 = False
        has_final = False
        
        for res in results:
            grades[res.exam_type] = res.grade # Vize 1 -> 80
            
            if res.exam_type == 'Vize 1': 
                vize1_score = res.grade
                has_vize1 = True
            elif res.exam_type == 'Vize 2': 
                vize2_score = res.grade
                has_vize2 = True
            elif res.exam_type == 'Final': 
                final_score = res.grade
                has_final = True
            elif res.exam_type == 'Büt': 
                final_score = res.grade # Büt, Finalin yerini alır
                has_final = True

        # Ortalama Hesapla (Vize1 %30 + Vize2 %30 + Final %40)
        # Eğer Vize 2 yoksa (Vize1 %40 + Final %60)
        average = 0
        letter_grade = "-"
        
        if has_final:
            if has_vize1 and has_vize2:
                average = (vize1_score * 0.3) + (vize2_score * 0.3) + (final_score * 0.4)
            elif has_vize1:
                average = (vize1_score * 0.4) + (final_score * 0.6)
            else:
                average = final_score # Sadece final varsa 
            
            letter_grade = calculate_letter_grade(average)

        transcript.append({
            'course_code': course.course_code,
            'course_name': course.course_name,
            'credits': course.credits,
            'grades': grades,
            'letter': letter_grade
        })
        
    return jsonify({'my_grades': transcript}) # Düzeltme: Frontend 'my_grades' bekliyor olabilir