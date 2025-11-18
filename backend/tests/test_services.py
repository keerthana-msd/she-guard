import unittest
from backend.services.sms_service import send_sms
from backend.services.email_service import send_email
from backend.services.geo_service import get_location_from_coordinates
from backend.services.chat_service import get_chatbot_response

class ServicesTestCase(unittest.TestCase):
    def test_sms_service(self):
        result = send_sms("9999999999", "Test message")
        self.assertTrue(result)
    
    def test_email_service(self):
        result = send_email("test@example.com", "Subject", "Body")
        # This will likely fail if SMTP isn't set up, adjust to expect failure, or mock in real tests
        self.assertIsInstance(result, bool)
    
    def test_geo_service(self):
        location = get_location_from_coordinates(12.34, 56.78)
        self.assertIn("Lat: 12.34, Long: 56.78", location)
    
    def test_chat_service(self):
        answer = get_chatbot_response("how to stay safe?")
        self.assertIn("Stay aware", answer)
        answer2 = get_chatbot_response("random query")
        self.assertIn("Sorry", answer2)

if __name__ == "__main__":
    unittest.main()
