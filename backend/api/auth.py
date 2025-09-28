from fastapi import APIRouter, HTTPException
from schemas.auth_schema import WeChatLoginRequest, PhoneBindRequest, PhoneLoginRequest
from service import auth_service

router = APIRouter()

@router.post("/wx_login")
async def wx_login(data: WeChatLoginRequest):
    try:
        user_data = await auth_service.process_wx_login(data)
        return {"success": True, "data": user_data}
    except (ValueError, ConnectionError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        # Log the exception for debugging 
        print(f"An unexpected error occurred during wx_login: {e}")
        raise HTTPException(status_code=500, detail=f"服务器内部错误: {e}")

@router.post("/bind_phone")
async def bind_phone(data: PhoneBindRequest):
    try:
        result = await auth_service.process_bind_phone(data)
        return {"success": True, "message": "手机号绑定成功", "data": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        # Log the exception for debugging
        print(f"An unexpected error occurred during bind_phone: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/phone_login")
async def phone_login(data: PhoneLoginRequest):
    try:
        user_data = await auth_service.process_phone_login(data)
        return {"success": True, "data": user_data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        # Log the exception for debugging
        print(f"An unexpected error occurred during phone_login: {e}")
        raise HTTPException(status_code=400, detail=str(e))