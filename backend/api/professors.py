from flask import request, jsonify
from . import api_blueprint
from models import db, Professors, Users, Roles, Courses
from .auth import token_required, roles_required

# Tüm Hocaları Listele (Sayfalı)
@api_blueprint.route('/admin/professors', methods=['GET'])
@roles_required(['Admin', 'Professor'])
def get_all_professors_admin(current_user):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('limit', 10, type=int) 

    pagination = Professors.query.paginate(page=page, per_page=per_page, error_out=False)
    professors = pagination.items

    output = []
    for prof in professors:
        user = Users.query.get(prof.user_id)
        
        dept_name = "Bilinmiyor"
        if prof.department:
            dept_name = prof.department.department_name

        output.append({
            'id': prof.id,
            'first_name': prof.first_name,
            'last_name': prof.last_name,
            'title': prof.title,
            'phone_number': prof.phone_number or "",
            'office_number': prof.office_number or "",
            'email': user.email if user else "",
            'department_name': dept_name,
            'department_id': prof.department_id
        })
    
    return jsonify({
        'professors': output,
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

# Yeni Hoca Ekleme (Sadece Admin)
@api_blueprint.route('/admin/professors', methods=['POST'])
@roles_required(['Admin'])
def create_professor(current_user):
    data = request.get_json()
    
    # Temel Veriler
    title = data.get('title')
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    department_id = data.get('department_id')
    email = data.get('email')
    password = data.get('password')

    if not all([first_name, last_name, department_id, email, password]):
        return jsonify({'error': 'Lütfen tüm alanları doldurun.'}), 400

    # Kullanıcı adı email'den üretilir
    username = email.split('@')[0]

    # Rolü bul
    prof_role = Roles.query.filter_by(role_name='Professor').first()
    
    try:
        # 1. Kullanıcı Hesabı Oluştur
        new_user = Users(username=username, email=email, password=password, role_id=prof_role.id)
        db.session.add(new_user)
        db.session.flush() # ID almak için flush

        # 2. Profesör Kaydı Oluştur
        new_prof = Professors(
            first_name=first_name,
            last_name=last_name,
            title=title,
            department_id=department_id,
            user_id=new_user.id
        )
        db.session.add(new_prof)
        db.session.commit()
        return jsonify({'message': 'Akademisyen başarıyla eklendi.'}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Hoca Bilgilerini Güncelle
@api_blueprint.route('/admin/professors/<int:prof_id>', methods=['PUT'])
@roles_required(['Admin'])
def update_professor(current_user, prof_id):
    data = request.get_json()
    prof = Professors.query.get_or_404(prof_id)
    user = Users.query.get(prof.user_id)

    if 'title' in data: prof.title = data.get('title')
    if 'phone_number' in data: prof.phone_number = data.get('phone_number')
    if 'office_number' in data: prof.office_number = data.get('office_number')
    if 'first_name' in data: prof.first_name = data.get('first_name')
    if 'last_name' in data: prof.last_name = data.get('last_name')
    if 'department_id' in data: prof.department_id = data.get('department_id')
    
    # Şifre/Email güncelleme
    if 'email' in data: user.email = data.get('email')
    if 'password' in data and data['password']: user.password = data.get('password')

    try:
        db.session.commit()
        return jsonify({'message': 'Hoca bilgileri güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Hoca Silme (Sadece Admin)
@api_blueprint.route('/admin/professors/<int:prof_id>', methods=['DELETE'])
@roles_required(['Admin'])
def delete_professor(current_user, prof_id):
    prof = Professors.query.get_or_404(prof_id)
    user = Users.query.get(prof.user_id)

    try:
        # 1. Verdiği derslerin hocasını NULL yap (Ders silinmesin)
        courses = Courses.query.filter_by(professor_id=prof.id).all()
        for c in courses:
            c.professor_id = None
        
        # 2. Takipçileri temizle 
        prof.followers = []

        # 3. Profesörü ve Kullanıcıyı sil
        db.session.delete(prof)
        if user:
            db.session.delete(user)

        db.session.commit()
        return jsonify({'message': 'Akademisyen silindi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@api_blueprint.route('/professors', methods=['GET', 'OPTIONS'])
@token_required
def get_professors_public(current_user):
    # Tüm hocaları çek
    all_profs = Professors.query.all()
    output = []

    for p in all_profs:
        # Takip durumu kontrolü (Hata vermemesi için güvenli hale getirildi)
        is_following = False
        try:
            # Eğer followers ilişkisi tanımlıysa kontrol et
            if hasattr(p, 'followers'):
                if any(u.id == current_user.id for u in p.followers):
                    is_following = True
        except:
            # İlişki yoksa veya hata varsa varsayılan False olsun (Sistem çökmesin)
            is_following = False

        output.append({
            'id': p.id,
            'first_name': p.first_name,
            'last_name': p.last_name,
            'title': p.title,
            # Veritabanında office_number boşsa bile boş string gönder
            'office_number': p.office_number if p.office_number else "", 
            'department_id': p.department_id,
            'is_following': is_following 
        })
    
    return jsonify(output)


# =========================================================
# 3. DETAY GÖRÜNTÜLEME (PROFİL SAYFASI İÇİN)
# =========================================================
@api_blueprint.route('/professors/<int:id>', methods=['GET', 'OPTIONS'])
@token_required
def get_professor_detail(current_user, id):
    prof = Professors.query.get(id)

    if not prof:
        return jsonify({'error': 'Akademisyen bulunamadı'}), 404

    user = Users.query.get(prof.user_id)
    dept_name = prof.department.department_name if prof.department else "Bölüm Yok"

    return jsonify({
        'id': prof.id,
        'title': prof.title,
        'first_name': prof.first_name,
        'last_name': prof.last_name,
        'email': user.email if user else "",
        'phone_number': prof.phone_number,
        'office_number': prof.office_number, 
        'department_name': dept_name
    })