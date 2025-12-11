from flask import request, jsonify
from . import api_blueprint
from models import db, Users, Students, Roles, Course_Registrations, Exam_Results # <--- EKLENDİ
from .auth import token_required, roles_required


# Yeni bir öğrenci oluşturma (Sadece Admin)
@api_blueprint.route('/students', methods=['POST'])
@roles_required(['Admin'])
def create_student(current_user):
    data = request.get_json()
    username = data.get('username')
    # mail'den üretelim
    email = data.get('email')
    if not username and email:
        username = email.split('@')[0]

    password = data.get('password')
    student_id = data.get('student_id')
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    department_id = data.get('department_id')

    if not all([password, email, student_id, first_name, last_name, department_id]):
        return jsonify({'error': 'Gerekli veriler eksik'}), 400

    student_role = Roles.query.filter_by(role_name='Student').first()
    if not student_role:
        return jsonify({'error': 'Öğrenci rolü bulunamadı'}), 500

    new_user = Users(
        username=username,
        password=password,
        email=email,
        role_id=student_role.id
    )

    try:
        db.session.add(new_user)
        db.session.flush()
        
        new_student = Students(
            student_id=student_id,
            first_name=first_name,
            last_name=last_name,
            user_id=new_user.id,
            department_id=department_id
        )
        db.session.add(new_student)
        db.session.commit()
        
        return jsonify({
            'message': 'Öğrenci ve kullanıcı hesabı başarıyla oluşturuldu',
            'user_id': new_user.id,
            'student_id': new_student.id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Tüm öğrencileri listeleme (Filtre ve Sayfalama ile)
@api_blueprint.route('/students', methods=['GET'])
@roles_required(['Admin', 'Professor'])
def get_all_students(current_user):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('limit', 20, type=int)
    dept_id = request.args.get('department_id', type=int)

    query = Students.query
    if dept_id:
        query = query.filter_by(department_id=dept_id)

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    students = pagination.items
    
    output = []
    for student in students:
        user = Users.query.get(student.user_id)
        email = user.email if user else "Belirtilmemiş"

        output.append({
            'id': student.id,
            'student_id': student.student_id,
            'first_name': student.first_name,
            'last_name': student.last_name,
            'user_id': student.user_id,
            'department_id': student.department_id,
            'email': email
        })
    
    return jsonify({
        'students': output,
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

# Öğrenci Güncelleme (Admin)
@api_blueprint.route('/students/<int:student_id>', methods=['PUT'])
@roles_required(['Admin'])
def update_student(current_user, student_id):
    student = Students.query.get_or_404(student_id)
    user = Users.query.get(student.user_id)
    
    data = request.get_json()

    if 'first_name' in data: student.first_name = data['first_name']
    if 'last_name' in data: student.last_name = data['last_name']
    if 'student_id' in data: student.student_id = data['student_id']
    if 'department_id' in data: student.department_id = data['department_id']

    if 'username' in data: user.username = data['username']
    if 'email' in data: user.email = data['email']
    
    if 'password' in data and data['password']:
        user.password = data['password'] 

    try:
        db.session.commit()
        return jsonify({'message': 'Öğrenci bilgileri güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# --- DÜZELTİLEN KISIM: GÜVENLİ SİLME ---
@api_blueprint.route('/students/<int:student_id>', methods=['DELETE'])
@roles_required(['Admin'])
def delete_student(current_user, student_id):
    student = Students.query.get_or_404(student_id)
    user_id = student.user_id
    
    try:
        # 1. Önce öğrencinin aldığı dersleri (Kayıtları) sil
        Course_Registrations.query.filter_by(student_id=student.id).delete()

        # 2. Öğrencinin sınav notlarını sil
        Exam_Results.query.filter_by(student_id=student.id).delete()

        # 3. Öğrencinin takip ettiği hocaları temizle (Many-to-Many)
        student.followed_professors = []
        
        # 4. Öğrenci tablosundan sil
        db.session.delete(student)
        
        # 5. En son Kullanıcı (User) hesabını sil
        user = Users.query.get(user_id)
        if user:
            db.session.delete(user)
        
        db.session.commit()
        return jsonify({'message': 'Öğrenci ve tüm verileri (dersler, notlar, hesap) silindi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Silme hatası: {str(e)}'}), 500