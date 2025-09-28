from pydantic import BaseModel
from typing import Optional

class UserInfo(BaseModel):
    nickName: str
    avatarUrl: str

class WeChatLoginRequest(BaseModel):
    code: str
    userInfo: UserInfo
    referralCode: Optional[str] = None

class PhoneBindRequest(BaseModel):
    encryptedData: str
    iv: str
    openid: str

class PhoneLoginRequest(BaseModel):
    phone_number: str
    verification_code: str