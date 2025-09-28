import os
import requests
from config.security import create_token, WECHAT_APPID, WECHAT_SECRET
from models.user_model import User
from schemas.auth_schema import WeChatLoginRequest, PhoneBindRequest, PhoneLoginRequest

def is_development_mode():
    return os.getenv("ENVIRONMENT", "development") == "development"

async def process_wx_login(data: WeChatLoginRequest):
    """处理微信登录逻辑"""
    openid : str 
    session_key : str 

    if is_development_mode():
        print("🔧 开发模式：使用 mock openid")
        openid = "mock_openid_for_dev"
        session_key = "mock_session_key_for_dev"
    else:
        # 生产模式下调用微信接口
        url = f"https://api.weixin.qq.com/sns/jscode2session?appid={WECHAT_APPID}&secret={WECHAT_SECRET}&js_code={data.code}&grant_type=authorization_code"
        try:
            resp = requests.get(url, timeout=5)
            resp.raise_for_status()
            result = resp.json()
            if result.get("errcode"):
                raise ValueError(f"微信 API 错误: {result.get('errmsg')}")
            openid = result["openid"]
            session_key = result["session_key"]
        except requests.RequestException as e:
            raise ConnectionError(f"连接微信 API 失败: {e}")

    if not openid:
        raise ValueError("无法从微信获取 openid")

    # 使用 Tortoise ORM 查找或创建用户
    user, created = await User.get_or_create(
        openid=openid,
        defaults={
            "nickname": data.userInfo.nickName,
            "avatar_url": data.userInfo.avatarUrl
        }
    )

    if created:
        print(f"✨ 新用户注册成功: {openid}")
    else:
        print(f"👋 欢迎回来: {openid}")

    # 生成 JWT
    token = create_token(user.openid)

    return {
        "token": token,
        "userInfo": {
            "id": user.id,
            "nickname": user.nickname,
            "avatarUrl": user.avatar_url,
            "phone_number": user.phone_number
        },
        "session_key": session_key # 注意：session_key 不应直接返回给前端，这里仅为示例
    }

async def process_bind_phone(data: PhoneBindRequest):
    """处理手机号绑定逻辑"""
    user = await User.get_or_none(openid=data.openid)
    if not user:
        raise ValueError("用户不存在")

    phone_number = "13800138000" # 开发模式下的模拟手机号
    
    # 在生产环境中，你需要使用 session_key 解密手机号
    # if not is_development_mode():
    #     decrypted_data = _decrypt_wechat_data(...)
    #     phone_number = decrypted_data['phoneNumber']

    # 检查手机号是否已被他人绑定
    existing_user = await User.get_or_none(phone_number=phone_number)
    if existing_user and existing_user.id != user.id:
        raise ValueError("该手机号已被其他用户绑定")

    user.phone_number = phone_number
    await user.save()

    return {"phone_number": user.phone_number}

async def process_phone_login(data: PhoneLoginRequest):
    """处理手机号登录逻辑"""
    # 验证码验证逻辑 (此处省略)
    
    user = await User.get_or_none(phone_number=data.phone_number)
    if not user:
        raise ValueError("该手机号未绑定微信账户")

    token = create_token(user.openid)

    return {
        "token": token,
        "userInfo": {
            "id": user.id,
            "nickname": user.nickname,
            "avatarUrl": user.avatar_url,
            "phone_number": user.phone_number
        }
    }