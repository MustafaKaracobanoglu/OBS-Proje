from flask import jsonify, request
from . import api_blueprint
from models import db, Users
from .auth import token_required

# 1. Profil Bilgilerini Getir (Read-Only)
@api_blueprint.route('/profile', methods=['GET'])
@token_required
def get_my_profile(current_user):
    # Temel kullanıcı bilgileri
    data = {
        'id': current_user.id,
        'username': current_user.username,
        'email': current_user.email,
        'role': current_user.role.role_name,
        'details': {}
    }

    # Eğer Öğrenciyse -> Okul No ve Bölüm
    if current_user.student:
        st = current_user.student
        data['details'] = {
            'full_name': f"{st.first_name} {st.last_name}",
            'school_no': st.student_id,
            'department': st.department.department_name if st.department else "-",
            'department_id': st.department_id 
        }
    
    # Eğer Hocaysa -> Unvan ve Bölüm
    elif current_user.professor:
        pr = current_user.professor
        data['details'] = {
            'full_name': f"{pr.title} {pr.first_name} {pr.last_name}",
            'department': pr.department.department_name if pr.department else "-",
            'phone': pr.phone_number or "Girilmemiş",
            'office': pr.office_number or "Girilmemiş"
        }
    
    # Eğer Adminse
    else:
        data['details'] = {
            'full_name': "Sistem Yöneticisi",
            'department': "Bilgi İşlem Daire Bşk."
        }

    return jsonify(data)

# 2. Şifre Değiştirme
@api_blueprint.route('/profile/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    data = request.get_json()
    old_password = data.get('old_password')
    new_password = data.get('new_password')

    # Boş alan kontrolü
    if not all([old_password, new_password]):
        return jsonify({'error': 'Eski ve yeni şifre zorunludur.'}), 400

    # --- YENİ EKLENEN KISIM: 8 KARAKTER KONTROLÜ ---
    if len(new_password) < 8:
        return jsonify({'error': 'Yeni şifre en az 8 karakter olmalıdır.'}), 400
    # -----------------------------------------------

    # Eski şifre doğru mu?
    if not current_user.check_password(old_password):
        return jsonify({'error': 'Mevcut şifrenizi yanlış girdiniz.'}), 401

    # Yeni şifreyi kaydet
    try:
        current_user.password = new_password
        db.session.commit()
        return jsonify({'message': 'Şifreniz başarıyla güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500