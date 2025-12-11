from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt

db = SQLAlchemy()
bcrypt = Bcrypt()

# --- ÇOKA-ÇOK İLİŞKİ TABLOSU (TAKİPÇİLER) ---
followers = db.Table('followers',
    db.Column('student_id', db.Integer, db.ForeignKey('students.id'), primary_key=True),
    db.Column('professor_id', db.Integer, db.ForeignKey('professors.id'), primary_key=True)
)

# --- MODELLER ---
class Roles(db.Model):
    __tablename__ = 'roles'
    id = db.Column(db.Integer, primary_key=True)
    role_name = db.Column(db.String(50), unique=True, nullable=False)
    users = db.relationship('Users', backref='role', lazy=True)
    def __repr__(self): return f'<Role {self.role_name}>'

class Departments(db.Model):
    __tablename__ = 'departments'
    id = db.Column(db.Integer, primary_key=True)
    department_name = db.Column(db.String(100), unique=True, nullable=False)
    courses = db.relationship('Courses', backref='department', lazy=True)
    professors = db.relationship('Professors', backref='department', lazy=True)
    students = db.relationship('Students', backref='department', lazy=True)
    def __repr__(self): return f'<Department {self.department_name}>'

class Users(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    _password = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    role_id = db.Column(db.Integer, db.ForeignKey('roles.id'), nullable=False)
    
    student = db.relationship('Students', backref='user', uselist=False)
    professor = db.relationship('Professors', backref='user', uselist=False)

    @property
    def password(self): raise AttributeError('Parola okunamıyor.')
    @password.setter
    def password(self, password_text):
        self._password = bcrypt.generate_password_hash(password_text).decode('utf-8')
    def check_password(self, password_text):
        return bcrypt.check_password_hash(self._password, password_text)

class Students(db.Model):
    __tablename__ = 'students'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(20), unique=True, nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)
    
    # Takip Edilen Hocalar
    followed_professors = db.relationship('Professors', secondary=followers, lazy='subquery', backref=db.backref('followers', lazy=True))

class Professors(db.Model):
    __tablename__ = 'professors'
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    title = db.Column(db.String(50))
    phone_number = db.Column(db.String(20), nullable=True) 
    office_number = db.Column(db.String(20), nullable=True) 
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)
    courses = db.relationship('Courses', backref='professor', lazy=True)

class Courses(db.Model):
    __tablename__ = 'courses'
    id = db.Column(db.Integer, primary_key=True)
    course_code = db.Column(db.String(20), unique=True, nullable=False)
    course_name = db.Column(db.String(100), nullable=False)
    credits = db.Column(db.Integer, nullable=False)
    quota = db.Column(db.Integer, default=50, nullable=False) 
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)
    professor_id = db.Column(db.Integer, db.ForeignKey('professors.id'), nullable=True)

class Course_Registrations(db.Model):
    __tablename__ = 'course_registrations'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=False)
    registration_date = db.Column(db.DateTime, default=db.func.now())

class Exams(db.Model):
    __tablename__ = 'exams'
    id = db.Column(db.Integer, primary_key=True)
    exam_type = db.Column(db.String(50), nullable=False)
    exam_date = db.Column(db.DateTime, nullable=False)
    classroom = db.Column(db.String(50), nullable=True)
    is_visible = db.Column(db.Boolean, default=True) 
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=False)

class Exam_Results(db.Model):
    __tablename__ = 'exam_results'
    id = db.Column(db.Integer, primary_key=True)
    grade = db.Column(db.Float, nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    
    
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=False)
    exam_type = db.Column(db.String(50), nullable=False) # 'Vize 1', 'Final'
    
    # Bir dersten, bir sınav türünden 1 not olabilir
    __table_args__ = (db.UniqueConstraint('student_id', 'course_id', 'exam_type', name='_student_course_exam_uc'),)

class Announcements(db.Model):
    __tablename__ = 'announcements'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    content = db.Column(db.Text, nullable=False)
    date_posted = db.Column(db.DateTime, default=db.func.now())
    
    file_path = db.Column(db.String(255), nullable=True) 
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) 
    author = db.relationship('Users', backref='announcements', lazy=True)
    
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=True)

class Settings(db.Model):
    __tablename__ = 'settings'
    id = db.Column(db.Integer, primary_key=True)
    setting_name = db.Column(db.String(50), unique=True, nullable=False)
    setting_value = db.Column(db.String(50), nullable=False)

class Notifications(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.String(255), nullable=False)
    link = db.Column(db.String(255), nullable=True) # Link
    is_read = db.Column(db.Boolean, default=False)
    date_created = db.Column(db.DateTime, default=db.func.now())

class SystemAlerts(db.Model):
    __tablename__ = 'system_alerts'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)   
    content = db.Column(db.Text, nullable=False)        
    severity = db.Column(db.String(20), default='info') 
    created_at = db.Column(db.DateTime, default=db.func.now())