from flask import jsonify
from . import api_blueprint
from models import db, Notifications
from .auth import token_required

# Bildirimlerimi Getir
@api_blueprint.route('/notifications', methods=['GET'])
@token_required
def get_my_notifications(current_user):
    # En yeniden eskiye doğru getir
    notifs = Notifications.query.filter_by(user_id=current_user.id)\
        .order_by(Notifications.date_created.desc()).all()
    
    output = []
    for n in notifs:
        output.append({
            'id': n.id,
            'message': n.message,
            'link': n.link, # <--- BU SATIRI EKLE
            'is_read': n.is_read,
            'date': n.date_created.isoformat()
        })
    return jsonify({'notifications': output})

# Hepsini Okundu İşaretle
@api_blueprint.route('/notifications/read-all', methods=['POST'])
@token_required
def mark_all_read(current_user):
    try:
        Notifications.query.filter_by(user_id=current_user.id, is_read=False)\
            .update({'is_read': True})
        db.session.commit()
        return jsonify({'message': 'Tümü okundu.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@api_blueprint.route('/notifications/<int:id>/read', methods=['PUT'])
@token_required
def mark_one_read(current_user, id):
    # Sadece o kullanıcıya ait olan bildirimi bul
    notif = Notifications.query.filter_by(id=id, user_id=current_user.id).first()
    
    if not notif:
        return jsonify({'error': 'Bildirim bulunamadı veya yetkiniz yok.'}), 404
    
    notif.is_read = True
    db.session.commit()
    
    return jsonify({'message': 'Bildirim okundu olarak işaretlendi.'})