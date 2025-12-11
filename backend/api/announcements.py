from flask import jsonify, request, current_app, url_for
from . import api_blueprint
from models import db, Announcements, Courses, Users, Roles, Notifications
from .auth import token_required, roles_required
import os
from werkzeug.utils import secure_filename # Dosya adı güvenliği için

# Tüm duyuruları listeleme
@api_blueprint.route('/announcements', methods=['GET'])
def get_all_announcements():
    # Sayfalama Parametrelerini Al
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('limit', 10, type=int)

    # SQLAlchemy Pagination (Tarihe göre en yeniden eskiye)
    pagination = Announcements.query.order_by(Announcements.date_posted.desc()).paginate(page=page, per_page=per_page, error_out=False)
    announcements = pagination.items
    
    output = []
    for ann in announcements:
        author_name = "Bilinmiyor"
        author_id = None
        if ann.author:
            author_id = ann.author.id
            if ann.author.role.role_name == 'Admin':
                author_name = "Sistem Yöneticisi"
            elif ann.author.professor:
                prof = ann.author.professor
                author_name = f"{prof.title} {prof.first_name} {prof.last_name}"
            else:
                author_name = ann.author.username

        # Linkler
        view_url = None
        download_url = None
        if ann.file_path:
            base_url = request.host_url.rstrip('/')
            view_url = f"{base_url}/static/uploads/{ann.file_path}"
            download_url = f"{base_url}/api/download/{ann.file_path}"

        output.append({
            'id': ann.id,
            'title': ann.title,
            'content': ann.content,
            'date_posted': ann.date_posted.isoformat(),
            'course_id': ann.course_id,
            'author_name': author_name,
            'author_id': author_id,
            'file_name': ann.file_path,
            'view_url': view_url,     
            'download_url': download_url 
        })
    
    # FORMAT DEĞİŞTİ: Artık toplam sayıyı da gönderiyoruz
    return jsonify({
        'announcements': output,
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

# Yeni duyuru oluşturma (DOSYA DESTEKLİ)
@api_blueprint.route('/announcements', methods=['POST'])
@roles_required(['Admin', 'Professor'])
def create_announcement(current_user):
    # FormData ile geldiği için request.form ve request.files kullanıyoruz
    title = request.form.get('title')
    content = request.form.get('content')
    course_id = request.form.get('course_id') # String gelir, int'e çevirmek gerekebilir
    
    file = request.files.get('file') # Dosyayı al

    if not all([title, content]):
        return jsonify({'error': 'Başlık ve içerik zorunludur.'}), 400
    
    filename = None
    if file and file.filename != '':
        # Dosya adını güvenli hale getir
        filename = secure_filename(file.filename)
        # Dosyayı kaydet
        save_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(save_path)

    # course_id boş gelebilir ('null' stringi olarak gelebilir frontend'den)
    cid = None
    if course_id and course_id != 'null':
        cid = int(course_id)

    new_announcement = Announcements(
        title=title, 
        content=content, 
        course_id=cid, 
        author_id=current_user.id,
        file_path=filename # Veritabanına sadece ismini kaydediyoruz
    )

    try:
        db.session.add(new_announcement)
        
        # BİLDİRİM
        if current_user.role.role_name == 'Professor' and current_user.professor:
            prof = current_user.professor
            for student in prof.followers:
                msg = f"{prof.title} {prof.last_name} yeni duyuru paylaştı: {title}"
                notif = Notifications(user_id=student.user_id, message=msg, link="/duyurular")
                db.session.add(notif)
        
        db.session.commit()
        return jsonify({'message': 'Duyuru oluşturuldu.'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Silme İşlemi 
@api_blueprint.route('/announcements/<int:ann_id>', methods=['DELETE'])
@token_required
def delete_announcement(current_user, ann_id):
    ann = Announcements.query.get_or_404(ann_id)
    
    is_admin = current_user.role.role_name == 'Admin'
    is_author = ann.author_id == current_user.id
    
    if not (is_admin or is_author):
        return jsonify({'error': 'Bu duyuruyu silme yetkiniz yok.'}), 403

    try:
        db.session.delete(ann)
        db.session.commit()
        return jsonify({'message': 'Duyuru silindi.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500