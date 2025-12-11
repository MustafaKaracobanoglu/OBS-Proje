from flask import jsonify, request
from . import api_blueprint
from models import db, Students, Professors
from .auth import token_required

# Tüm Hocaları Listele (Takip durumunu da göstererek)
@api_blueprint.route('/followers/professors', methods=['GET'])
@token_required
def get_all_professors_with_status(current_user):
    # Sadece öğrenciler bu sayfayı görebilsin 
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Bu liste öğrenciler içindir.'}), 403

    student = current_user.student
    # --- Sadece öğrencinin bölümündeki hocaları getir ---
    professors = Professors.query.filter_by(department_id=student.department_id).all()
    # -----------------------------------------------------------------------
    
    output = []
    for prof in professors:
        is_following = prof in student.followed_professors
        output.append({
            'id': prof.id,
            'title': prof.title,
            'first_name': prof.first_name,
            'last_name': prof.last_name,
            'department_id': prof.department_id,
            'is_following': is_following
        })
    return jsonify({'professors': output})

# Takip Et / Takipten Çık (Toggle)
@api_blueprint.route('/followers/toggle/<int:professor_id>', methods=['POST'])
@token_required
def toggle_follow(current_user, professor_id):
    if current_user.role.role_name != 'Student':
        return jsonify({'error': 'Sadece öğrenciler takip edebilir.'}), 403

    student = current_user.student
    professor = Professors.query.get(professor_id)

    if not professor:
        return jsonify({'error': 'Hoca bulunamadı.'}), 404

    # Zaten takip ediyor mu?
    if professor in student.followed_professors:
        # Takipten Çık (Unfollow)
        student.followed_professors.remove(professor)
        action = "unfollowed"
        msg = f"{professor.title} {professor.last_name} takipten çıkarıldı."
    else:
        # Takip Et (Follow)
        student.followed_professors.append(professor)
        action = "followed"
        msg = f"{professor.title} {professor.last_name} takip ediliyor."

    try:
        db.session.commit()
        return jsonify({'message': msg, 'action': action})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500