from flask import request, jsonify
from . import api_blueprint
from models import db, SystemAlerts
from .auth import token_required, roles_required

# 1. DUYURULARI GETİR (Herkese Açık - Giriş Yapmış Olmalı)
@api_blueprint.route('/alerts', methods=['GET'])
@token_required
def get_alerts(current_user):
    alerts = SystemAlerts.query.order_by(SystemAlerts.created_at.desc()).all()
    output = []
    for alert in alerts:
        output.append({
            'id': alert.id,
            'title': alert.title,
            'content': alert.content,
            'severity': alert.severity,
            'date': alert.created_at.strftime('%d.%m.%Y')
        })
    return jsonify(output)

# 2. YENİ DUYURU EKLE (Sadece Admin)
@api_blueprint.route('/alerts', methods=['POST'])
@roles_required(['Admin'])
def create_alert(current_user):
    data = request.get_json()
    if not data.get('title') or not data.get('content'):
        return jsonify({'error': 'Başlık ve içerik zorunludur.'}), 400
    
    new_alert = SystemAlerts(
        title=data['title'],
        content=data['content'],
        severity=data.get('severity', 'info')
    )
    db.session.add(new_alert)
    db.session.commit()
    return jsonify({'message': 'Duyuru yayınlandı.'}), 201

@api_blueprint.route('/alerts/<int:id>', methods=['PUT'])
@roles_required(['Admin'])
def update_alert(current_user, id):
    alert = SystemAlerts.query.get_or_404(id)
    data = request.get_json()

    if 'title' in data:
        alert.title = data['title']
    if 'content' in data:
        alert.content = data['content']
    if 'severity' in data:
        alert.severity = data['severity']

    try:
        db.session.commit()
        return jsonify({'message': 'Duyuru güncellendi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# 3. DUYURU SİL (Sadece Admin)
@api_blueprint.route('/alerts/<int:id>', methods=['DELETE'])
@roles_required(['Admin'])
def delete_alert(current_user, id):
    alert = SystemAlerts.query.get_or_404(id)
    db.session.delete(alert)
    db.session.commit()
    return jsonify({'message': 'Duyuru kaldırıldı.'})