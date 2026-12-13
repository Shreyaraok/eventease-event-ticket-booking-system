
from getpass import getpass
import hashlib
import secrets

from app.database import SessionLocal
from app.models import User

db = SessionLocal()

try:
    email = input("Enter admin email: ").strip()
    password = getpass("Enter admin password: ")

    existing = db.query(User).filter(User.email == email).first()

    if existing:
        print("This email is already registered.")
    elif not email or not password:
        print("Email and password cannot be empty.")
    else:
        salt = secrets.token_hex(16)
        hashed = hashlib.pbkdf2_hmac(
            "sha256", password.encode(), salt.encode(), 100000
        ).hex()

        admin = User(
            email=email,
            hashed_password=f"{salt}${hashed}",
            role="admin"
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully!")

finally:
    db.close()
