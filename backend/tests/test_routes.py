import unittest
import json
from backend import create_app
from backend.utils.database import db

class RoutesTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
        self.app.config["TESTING"] = True
        self.client = self.app.test_client()
        with self.app.app_context():
            db.create_all()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_register_login(self):
        resp = self.client.post("/api/auth/register", data=json.dumps({
            "username": "user", "email": "user@example.com", "password": "pw"
        }), content_type="application/json")
        self.assertEqual(resp.status_code, 201)
        self.assertIn(b"User registered successfully", resp.data)

        resp = self.client.post("/api/auth/login", data=json.dumps({
            "email": "user@example.com", "password": "pw"
        }), content_type="application/json")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("token", resp.get_data(as_text=True))

    def test_invalid_login(self):
        resp = self.client.post("/api/auth/login", data=json.dumps({
            "email": "nouser@example.com", "password": "pw"
        }), content_type="application/json")
        self.assertEqual(resp.status_code, 401)

    # Add tests for other endpoints similarly

if __name__ == "__main__":
    unittest.main()
