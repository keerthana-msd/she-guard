"""
Quick test to check login functionality
"""
import sys
sys.path.insert(0, 'D:\\she-guard')

from backend import create_app
from backend.utils.database import db
from backend.models.user_model import User

app = create_app()

with app.app_context():
    print("\n" + "="*60)
    print("LOGIN FUNCTIONALITY TEST")
    print("="*60)
    
    # Check if database exists
    try:
        user_count = User.query.count()
        print(f"\n✅ Database connected")
        print(f"📊 Total users in database: {user_count}")
        
        if user_count == 0:
            print("\n⚠️  NO USERS FOUND!")
            print("You need to register a user first.")
            print("\nOptions:")
            print("1. Go to app and click 'Register'")
            print("2. Or run: python create_test_user.py")
        else:
            print("\n👥 Users in database:")
            users = User.query.all()
            for user in users:
                print(f"   - {user.username} ({user.email})")
            
            # Test login with first user
            test_user = users[0]
            print(f"\n🧪 Testing login for: {test_user.email}")
            
            # Try checking password
            test_password = "password123"  # Common test password
            if test_user.check_password(test_password):
                print(f"✅ Password 'password123' works for {test_user.email}")
            else:
                print(f"❌ Password 'password123' does NOT work")
                print("   Try using the password you set during registration")
    
    except Exception as e:
        print(f"\n❌ Database Error: {e}")
        print("\nPossible issues:")
        print("1. Database not initialized - run: python init_db.py")
        print("2. Database file missing")
        print("3. Schema mismatch")
    
    print("\n" + "="*60)
    print("\n💡 To fix login issues:")
    print("1. Make sure you've registered a user")
    print("2. Use correct email and password")
    print("3. Check backend console for errors")
    print("4. Clear browser cache/localStorage")
    print("="*60 + "\n")
