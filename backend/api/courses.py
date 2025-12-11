from flask import request, jsonify
from . import api_blueprint
from models import db, Courses, Course_Registrations, Students, Exams, Exam_Results # <--- EKSİK OLANLAR EKLENDİ
from .auth import token_required, roles_required

# Tüm dersleri listeleme
@api_blueprint.route('/courses', methods=['GET'])
def get_all_courses():
    # Sayfalama Parametreleri (Opsiyonel)
    page = request.args.get('page', type=int)
    per_page = request.args.get('limit', 10, type=int)

    query = Courses.query

    if page:
        # Sayfalama İstenmişse
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        courses = pagination.items
        total = pagination.total
        pages = pagination.pages
    else:
        # Sayfalama Yoksa (Tümünü Getir - Dropdownlar için)
        courses = query.all()
        total = len(courses)
        pages = 1

    output = []
    for course in courses:
        prof_name = "Atanmamış"
        course_prof_user_id = None

        if course.professor:
            prof_name = f"{course.professor.title} {course.professor.first_name} {course.professor.last_name}"
            course_prof_user_id = course.professor.user_id 

        output.append({
            'id': course.id,
            'course_code': course.course_code,
            'course_name': course.course_name,
            'credits': course.credits,
            'quota': course.quota,
            'department_id': course.department_id,
            'professor_id': course.professor_id,
            'professor_name': prof_name,
            'course_prof_user_id': course_prof_user_id
        })
    
    # Hem listeyi hem de sayfa bilgisini dönüyoruz
    return jsonify({
        'courses': output,
        'total': total,
        'pages': pages
    })

# Hoca Derslerini Getirme
@api_blueprint.route('/courses/teaching', methods=['GET'])
@token_required
def get_my_teaching_courses(current_user):
    if current_user.role.role_name != 'Professor':
        return jsonify({'error': 'Sadece hocalar görebilir.'}), 403
    
    if not current_user.professor:
        return jsonify({'courses': []}) 
    
    try:
        my_courses = Courses.query.filter_by(professor_id=current_user.professor.id).all()
        output = []
        for c in my_courses:
            output.append({
                'id': c.id,
                'course_code': c.course_code,
                'course_name': c.course_name
            })
        return jsonify({'courses': output})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dersi Güncelleme
@api_blueprint.route('/courses/<int:course_id>', methods=['PUT'])
@roles_required(['Admin'])
def update_course(current_user, course_id):
    course = Courses.query.get_or_404(course_id)
    data = request.get_json()

    if 'course_name' in data: course.course_name = data['course_name']
    if 'course_code' in data: course.course_code = data['course_code']
    if 'credits' in data: course.credits = int(data['credits'])
    if 'quota' in data: course.quota = int(data['quota'])
    
    if 'professor_id' in data:
        pid = data['professor_id']
        course.professor_id = int(pid) if pid and pid != -1 else None

    try:
        db.session.commit()
        return jsonify({'message': 'Ders güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Yeni bir ders oluşturma
@api_blueprint.route('/courses', methods=['POST'])
@roles_required(['Admin', 'Professor'])
def create_course(current_user):
    data = request.get_json()
    course_code = data.get('course_code')
    course_name = data.get('course_name')
    credits = data.get('credits')
    department_id = data.get('department_id')
    professor_id = data.get('professor_id')

    if not all([course_code, course_name, credits, department_id]):
        return jsonify({'error': 'Eksik bilgi girişi!!!'}), 400

    new_course = Courses(
        course_code=course_code,
        course_name=course_name,
        credits=credits,
        department_id=department_id,
        professor_id=professor_id
    )

    try:
        db.session.add(new_course)
        db.session.commit()
        return jsonify({'message': 'Ders başarıyla oluşturuldu', 'course_id': new_course.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Ders silme
@api_blueprint.route('/courses/<int:course_id>', methods=['DELETE'])
@roles_required(['Admin'])
def delete_course(current_user, course_id):
    course = Courses.query.get_or_404(course_id)
    try:
        db.session.delete(course)
        db.session.commit()
        return jsonify({'message': 'Ders başarıyla kaldırıldı'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# NOTLARI VE ÖĞRENCİLERİ GETİRME
@api_blueprint.route('/courses/<int:course_id>/students', methods=['GET'])
@token_required
def get_course_students(current_user, course_id):
    registrations = Course_Registrations.query.filter_by(course_id=course_id).all()
    
    output = []
    for reg in registrations:
        student = Students.query.get(reg.student_id)
        if student:
            # Notları çek
            results = Exam_Results.query.filter_by(student_id=student.id, course_id=course_id).all()
            
            grades = {'Vize 1': '', 'Vize 2': '', 'Final': '', 'Büt': ''}
            for res in results:
                if res.exam_type in grades:
                    grades[res.exam_type] = res.grade

            output.append({
                'student_id': student.id,
                'school_no': student.student_id,
                'name': f"{student.first_name} {student.last_name}",
                'grades': grades,
                'course_id': course_id 
            })
    return jsonify({'students': output})