from flask import Blueprint

api_blueprint = Blueprint('api', __name__)

from . import users, departments, courses, students, professors, registrations, exams ,announcements, auth, dashboard ,followers , notifications , profile, alerts