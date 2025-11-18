import unittest
from backend.utils.database import db
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.models.sos_model import SOSAlert
from backend.models.logs_model import Log
from backend.models.admin_model import Admin
from backend import create_app

class ModelsTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
        self.app.config["TESTING"] = True
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_user_password(self):
        user = User(username="testuser", email="test@example.com")
        user.set_password("securepw")
        self.assertTrue(user.check_password("securepw"))
        self.assertFalse(user.check_password("wrongpw"))

    def test_contact_model(self):
        user = User(username="user1", email="user1@example.com")
        user.set_password("pw")
        db.session.add(user)
        db.session.commit()
        contact = Contact(user_id=user.id, name="Guardian", phone="1234567890")
        db.session.add(contact)
        db.session.commit()
        self.assertEqual(contact.name, "Guardian")

    def test_sosalert_model(self):
        user = User(username="user2", email="user2@example.com")
        user.set_password("pw")
        db.session.add(user)
        db.session.commit()
        sos = SOSAlert(user_id=user.id, location="Loc X", status="active")
        db.session.add(sos)
        db.session.commit()
        self.assertEqual(sos.location, "Loc X")

    def test_log_model(self):
        log = Log(user_id=None, action="System started", ip_address="127.0.0.1")
        db.session.add(log)
        db.session.commit()
        self.assertEqual(log.action, "System started")

    def test_admin_model(self):
        admin = Admin(username="admin1", email="admin1@example.com")
        admin.set_password("adminpw")
        db.session.add(admin)
        db.session.commit()
        self.assertTrue(admin.check_password("adminpw"))

if __name__ == "__main__":
    unittest.main()
