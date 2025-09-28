import requests
import json

def test_wx_login():
    url = "http://127.0.0.1:8000/wx_login"
    
    # 测试不同的code
    test_cases = [
        {"code": "test_user1", "desc": "正常用户1"},
        {"code": "test_user2", "desc": "正常用户2"},
        {"code": "test_admin", "desc": "管理员用户"},
    ]
    
    for case in test_cases:
        print(f"\n测试: {case['desc']}")
        response = requests.post(url, json={"code": case["code"]})
        
        print(f"状态码: {response.status_code}")
        print(f"响应: {response.json()}")

if __name__ == "__main__":
    test_wx_login()