import jwt
import time
from dotenv import load_dotenv
import os
load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET")
WECHAT_APPID = os.getenv("WECHAT_APPID") 
WECHAT_SECRET = os.getenv("WECHAT_SECRET")

def create_token(openid: str) -> str:
    payload = {
        "openid": openid,
        "exp": int(time.time()) + 60 * 60 * 24  # 24 hours lapsed
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")
