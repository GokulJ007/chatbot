"""
Initialize database with test users
Run this script to create the database and populate it with test data
"""

from database import engine, SessionLocal, Base
from models import User
from roles import Role

# Create tables
Base.metadata.create_all(bind=engine)

# Create session
db = SessionLocal()

# Check if users already exist
existing_users = db.query(User).count()
if existing_users > 0:
    print("Database already populated. Skipping...")
    db.close()
    exit()

# Add test users
test_users = [
    {
        "username": "gokul",
        "password": "gokul123",
        "role": Role.ADMIN
    },
    {
        "username": "john",
        "password": "john123",
        "role": Role.USER
    },
]

for user_data in test_users:
    user = User(
        username=user_data["username"],
        hashed_password=User.hash_password(user_data["password"]),
        role=user_data["role"]
    )
    db.add(user)

db.commit()
db.close()

print("✅ Database initialized with test users!")
print("Test users:")
print("  - gokul / gokul123 (admin)")
print("  - john / john123 (user)")
