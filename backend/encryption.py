import base64
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from config import settings


def _get_fernet() -> Fernet:
    key = settings.FERNET_KEY
    if key:
        if isinstance(key, str):
            key = key.encode()
        return Fernet(key)

    # Derive a stable Fernet key from SECRET_KEY via PBKDF2 so no separate env var is needed
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"ai-nexus-fernet-v1",
        iterations=100_000,
    )
    raw = kdf.derive(settings.SECRET_KEY.encode())
    return Fernet(base64.urlsafe_b64encode(raw))


def encrypt_api_key(raw_key: str) -> str:
    return _get_fernet().encrypt(raw_key.encode()).decode()


def decrypt_api_key(encrypted: str) -> str:
    return _get_fernet().decrypt(encrypted.encode()).decode()


def generate_fernet_key() -> str:
    return Fernet.generate_key().decode()
