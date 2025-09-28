# WeChat Login Testing Procedure
## VN Law BXT WeChat Mini-app Authentication Testing

---

## Overview

This document provides a comprehensive testing procedure for the WeChat Mini-app login functionality in the VN Law BXT platform. It covers both manual testing steps and automated testing approaches to ensure the authentication system works reliably across different scenarios.

---

## 1. Test Environment Setup

### 1.1 Prerequisites

**Development Tools:**
- WeChat Developer Tools (Latest version)
- Test WeChat account(s)
- Backend API server running locally or on staging
- Database with test data

**Required Configurations:**
- WeChat Mini-app AppID registered with WeChat
- Test domain whitelist configured
- Backend environment variables set:
  ```
  WECHAT_APP_ID=your_test_app_id
  WECHAT_APP_SECRET=your_test_app_secret
  JWT_SECRET_KEY=your_jwt_secret
  DATABASE_URL=your_test_database_url
  ```

**Test Accounts:**
- Primary test account (new user scenario)
- Secondary test account (existing user scenario)
- Admin test account (if applicable)

### 1.2 Environment Verification

Before starting tests, verify:

```bash
# 1. Check backend API health
curl -X GET "http://localhost:8000/auth/health"

# 2. Verify database connectivity
curl -X GET "http://localhost:8000/health/database"

# 3. Test WeChat API connectivity
curl -X POST "http://localhost:8000/test/wechat-connection"
```

Expected responses should indicate healthy status for all services.

---

## 2. Manual Testing Procedures

### 2.1 Fresh User Registration Flow

**Test Case ID:** `WX-LOGIN-001`
**Objective:** Verify new user can successfully register and login via WeChat

**Steps:**
1. **Launch Mini-app**
   - Open WeChat Developer Tools
   - Load the VN Law BXT Mini-app project
   - Click "Compile" and launch in simulator
   - **Expected:** App loads successfully, shows login page

2. **Initial State Verification**
   - Verify login page displays correctly
   - Check all UI elements are visible:
     - VN Law BXT logo and branding
     - Welcome text and benefits section
     - "微信一键登录" button
     - Privacy policy and terms links
   - **Expected:** All elements display properly without layout issues

3. **WeChat Login Process**
   - Click "微信一键登录" button
   - **Expected:** WeChat authorization dialog appears
   - Grant permission in the authorization dialog
   - **Expected:** Loading state displays ("正在登录中...")

4. **Backend Authentication**
   - Monitor network requests in Developer Tools
   - **Expected:**
     - POST request to `/auth/wechat-login`
     - Response includes `accessToken` and `refreshToken`
     - User data properly populated

5. **Post-Login State**
   - **Expected:** App navigates to main page
   - User profile displays with WeChat avatar and nickname
   - Subscription shows "免费版" (Free tier)
   - Query statistics show initial values (0 total, 10 remaining)

6. **Token Storage Verification**
   - Check WeChat storage in Developer Tools
   - **Expected:**
     - `access_token` stored securely
     - `refresh_token` stored securely
     - `user_info` contains user data
     - No sensitive data in plain text

**Pass/Fail Criteria:**
- ✅ Pass: User successfully logged in and redirected to main page
- ❌ Fail: Any error in the authentication flow or missing data

### 2.2 Existing User Login Flow

**Test Case ID:** `WX-LOGIN-002`
**Objective:** Verify returning user login and data persistence

**Steps:**
1. **Login with Previously Registered Account**
   - Use WeChat account that has logged in before
   - Follow steps 1-3 from Test Case WX-LOGIN-001
   - **Expected:** Faster login process (existing user path)

2. **Data Persistence Verification**
   - Check if previous query history is displayed
   - Verify subscription status is maintained
   - Confirm user statistics are accurate
   - **Expected:** All historical data preserved

3. **Profile Update Check**
   - Monitor backend logs for user update queries
   - **Expected:** User profile updated with latest WeChat info

**Pass/Fail Criteria:**
- ✅ Pass: User data preserved and updated appropriately
- ❌ Fail: Data loss or incorrect user information

### 2.3 Error Handling Tests

**Test Case ID:** `WX-LOGIN-003`
**Objective:** Verify proper error handling in various failure scenarios

#### 2.3.1 Network Error Simulation
**Steps:**
1. Disconnect network or set up network throttling
2. Attempt WeChat login
3. **Expected:**
   - Error message: "网络连接失败，请检查网络设置"
   - Retry button appears
   - No app crash

#### 2.3.2 WeChat Authorization Denial
**Steps:**
1. Start login process
2. Deny authorization in WeChat dialog
3. **Expected:**
   - Error message: "需要微信授权才能使用服务"
   - User can retry login
   - App remains on login page

#### 2.3.3 Backend Service Unavailable
**Steps:**
1. Stop backend API server
2. Attempt login
3. **Expected:**
   - Error message: "服务暂时不可用，请稍后重试"
   - Loading state stops
   - Retry functionality available

#### 2.3.4 Invalid WeChat Response
**Steps:**
1. Mock invalid WeChat API response (via backend testing)
2. Attempt login
3. **Expected:**
   - Graceful error handling
   - User-friendly error message
   - Option to retry

**Pass/Fail Criteria:**
- ✅ Pass: All error scenarios handled gracefully with user-friendly messages
- ❌ Fail: App crashes, shows technical errors, or becomes unresponsive

### 2.4 Token Management Tests

**Test Case ID:** `WX-LOGIN-004`
**Objective:** Verify JWT token lifecycle management

#### 2.4.1 Token Refresh Test
**Steps:**
1. Login successfully
2. Wait for access token to near expiration (modify expiry time for testing)
3. Make an API call that triggers token refresh
4. **Expected:**
   - Automatic token refresh occurs
   - New tokens stored
   - API call succeeds
   - No user interruption

#### 2.4.2 Refresh Token Expiry Test
**Steps:**
1. Login successfully
2. Manually expire refresh token in database
3. Try to use the app
4. **Expected:**
   - User redirected to login page
   - Clean logout process
   - No error dialogs

#### 2.4.3 Concurrent Login Test
**Steps:**
1. Login from Device A
2. Login with same account from Device B
3. Try to use Device A
4. **Expected:**
   - Device A session invalidated or both devices work (based on business logic)
   - Consistent behavior

**Pass/Fail Criteria:**
- ✅ Pass: Token lifecycle properly managed without user disruption
- ❌ Fail: Token issues cause app malfunction or security vulnerabilities

### 2.5 Security Tests

**Test Case ID:** `WX-LOGIN-005`
**Objective:** Verify security measures are properly implemented

#### 2.5.1 Token Security Test
**Steps:**
1. Login successfully
2. Inspect stored tokens in Developer Tools
3. **Expected:**
   - Tokens stored in secure storage
   - No tokens visible in plain text
   - Proper encryption applied to sensitive data

#### 2.5.2 Rate Limiting Test
**Steps:**
1. Attempt multiple rapid login attempts (>10 in 1 hour)
2. **Expected:**
   - Rate limiting activated
   - Appropriate error message
   - Temporary lockout period

#### 2.5.3 Session Security Test
**Steps:**
1. Login successfully
2. Manually tamper with stored tokens
3. Try to make API calls
4. **Expected:**
   - Invalid tokens detected
   - User redirected to login
   - No unauthorized access

**Pass/Fail Criteria:**
- ✅ Pass: All security measures function correctly
- ❌ Fail: Security vulnerabilities identified

---

## 3. Automated Testing

### 3.1 Frontend Unit Tests

**Test File:** `tests/frontend/auth.test.js`

```javascript
// Sample test structure
describe('WeChat Authentication', () => {
  beforeEach(() => {
    // Setup test environment
    wx.clearStorageSync();
  });

  test('should handle successful WeChat login', async () => {
    // Mock WeChat APIs
    wx.login = jest.fn().mockResolvedValue({ code: 'test_code' });
    wx.getUserInfo = jest.fn().mockResolvedValue({
      userInfo: { nickName: 'Test User' }
    });

    // Mock API response
    jest.spyOn(ApiService, 'post').mockResolvedValue({
      success: true,
      data: { accessToken: 'token', userInfo: {} }
    });

    // Execute login
    const result = await AuthService.wechatLogin();

    // Assertions
    expect(result.success).toBe(true);
    expect(wx.login).toHaveBeenCalled();
    expect(ApiService.post).toHaveBeenCalledWith('/auth/wechat-login', expect.any(Object));
  });

  test('should handle login failure gracefully', async () => {
    // Mock failure scenarios
    wx.login = jest.fn().mockRejectedValue(new Error('WeChat login failed'));

    // Execute and verify error handling
    const result = await AuthService.wechatLogin();
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });
});
```

### 3.2 Backend API Tests

**Test File:** `tests/backend/test_auth_routes.py`

```python
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, Mock

def test_wechat_login_success():
    """Test successful WeChat login flow"""

    # Mock WeChat API response
    mock_wechat_response = {
        "openid": "test_openid",
        "session_key": "test_session_key"
    }

    with patch('httpx.AsyncClient.get') as mock_get:
        mock_get.return_value.json.return_value = mock_wechat_response

        response = client.post("/auth/wechat-login", json={
            "code": "test_code",
            "userInfo": {
                "nickName": "Test User",
                "avatarUrl": "https://test.com/avatar.jpg"
            }
        })

        assert response.status_code == 200
        data = response.json()
        assert data["success"] == True
        assert "accessToken" in data["data"]
        assert "refreshToken" in data["data"]

def test_wechat_login_invalid_code():
    """Test WeChat login with invalid code"""

    # Mock WeChat API error response
    mock_error_response = {
        "errcode": 40013,
        "errmsg": "invalid appid"
    }

    with patch('httpx.AsyncClient.get') as mock_get:
        mock_get.return_value.json.return_value = mock_error_response

        response = client.post("/auth/wechat-login", json={
            "code": "invalid_code",
            "userInfo": {"nickName": "Test User"}
        })

        assert response.status_code == 401
        assert "WeChat authentication failed" in response.json()["detail"]["message"]

def test_token_refresh():
    """Test token refresh functionality"""

    # Create test user and valid refresh token
    test_user = create_test_user()
    refresh_token = create_test_refresh_token(test_user.user_id)

    response = client.post("/auth/refresh-token", json={
        "refreshToken": refresh_token
    })

    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    assert "accessToken" in data["data"]
    assert "refreshToken" in data["data"]

def test_rate_limiting():
    """Test rate limiting on login endpoint"""

    # Make multiple rapid requests
    for i in range(15):  # Exceed rate limit of 10
        response = client.post("/auth/wechat-login", json={
            "code": f"test_code_{i}",
            "userInfo": {"nickName": "Test User"}
        })

    # Last request should be rate limited
    assert response.status_code == 429
```

### 3.3 Integration Tests

**Test File:** `tests/integration/test_wechat_flow.py`

```python
@pytest.mark.integration
async def test_complete_wechat_login_flow():
    """Test complete end-to-end WeChat login flow"""

    # Step 1: Simulate WeChat code exchange
    wechat_code = "test_integration_code"
    user_info = {
        "nickName": "Integration Test User",
        "avatarUrl": "https://test.com/avatar.jpg"
    }

    # Step 2: Make login request
    response = await async_client.post("/auth/wechat-login", json={
        "code": wechat_code,
        "userInfo": user_info
    })

    assert response.status_code == 200
    auth_data = response.json()["data"]
    access_token = auth_data["accessToken"]

    # Step 3: Verify token works for authenticated requests
    headers = {"Authorization": f"Bearer {access_token}"}
    profile_response = await async_client.get("/auth/me", headers=headers)

    assert profile_response.status_code == 200
    profile_data = profile_response.json()["data"]
    assert profile_data["userInfo"]["nickName"] == user_info["nickName"]

    # Step 4: Test token refresh
    refresh_response = await async_client.post("/auth/refresh-token", json={
        "refreshToken": auth_data["refreshToken"]
    })

    assert refresh_response.status_code == 200
    new_tokens = refresh_response.json()["data"]
    assert new_tokens["accessToken"] != access_token  # New token generated
```

---

## 4. Performance Testing

### 4.1 Load Testing Script

**File:** `tests/performance/load_test.py`

```python
import asyncio
import aiohttp
import time
from concurrent.futures import ThreadPoolExecutor

async def test_concurrent_logins(concurrent_users=50):
    """Test concurrent login requests"""

    async def single_login_request(session, user_id):
        start_time = time.time()

        try:
            async with session.post('/auth/wechat-login', json={
                "code": f"test_code_{user_id}",
                "userInfo": {"nickName": f"User_{user_id}"}
            }) as response:
                response_time = time.time() - start_time
                return {
                    "user_id": user_id,
                    "status_code": response.status,
                    "response_time": response_time,
                    "success": response.status == 200
                }
        except Exception as e:
            return {
                "user_id": user_id,
                "error": str(e),
                "response_time": time.time() - start_time,
                "success": False
            }

    # Create concurrent requests
    async with aiohttp.ClientSession(base_url="http://localhost:8000") as session:
        tasks = [single_login_request(session, i) for i in range(concurrent_users)]
        results = await asyncio.gather(*tasks)

    # Analyze results
    successful_logins = [r for r in results if r["success"]]
    failed_logins = [r for r in results if not r["success"]]
    avg_response_time = sum(r["response_time"] for r in successful_logins) / len(successful_logins)

    print(f"Concurrent Users: {concurrent_users}")
    print(f"Successful Logins: {len(successful_logins)}")
    print(f"Failed Logins: {len(failed_logins)}")
    print(f"Average Response Time: {avg_response_time:.2f}s")
    print(f"Success Rate: {len(successful_logins)/concurrent_users*100:.1f}%")

if __name__ == "__main__":
    asyncio.run(test_concurrent_logins())
```

### 4.2 Performance Benchmarks

**Target Performance Metrics:**
- Login response time: < 2 seconds (95th percentile)
- Token refresh time: < 500ms (95th percentile)
- Concurrent login capacity: 100 users/second
- Database query time: < 100ms (average)

**Test Scenarios:**
1. **Normal Load:** 10 concurrent users
2. **Peak Load:** 50 concurrent users
3. **Stress Load:** 100 concurrent users
4. **Endurance:** Sustained 25 users for 10 minutes

---

## 5. Device and Platform Testing

### 5.1 Device Compatibility Matrix

| Device Type | OS Version | WeChat Version | Test Status | Notes |
|-------------|------------|----------------|-------------|--------|
| iPhone 12 Pro | iOS 16.x | 8.0.x | ✅ Pass | Primary test device |
| iPhone SE (2nd) | iOS 15.x | 8.0.x | ✅ Pass | Small screen test |
| Samsung Galaxy S21 | Android 12 | 8.0.x | ✅ Pass | Android compatibility |
| Huawei P40 | Android 10 | 8.0.x | ⚠️ Test | HMS compatibility |
| iPad Pro | iPadOS 16.x | 8.0.x | ✅ Pass | Tablet layout |

### 5.2 Network Condition Tests

**Test Scenarios:**
1. **WiFi (Fast):** > 10 Mbps
2. **4G (Normal):** 1-5 Mbps
3. **3G (Slow):** < 1 Mbps
4. **Weak Signal:** Intermittent connectivity
5. **Offline Mode:** No connectivity

**Expected Behaviors:**
- Graceful degradation on slow connections
- Appropriate loading states
- Offline error messages
- Retry mechanisms for failed requests

---

## 6. Test Data Management

### 6.1 Test User Accounts

```yaml
# test_users.yaml
test_users:
  primary_new_user:
    wechat_openid: "test_openid_001"
    nickname: "测试用户一"
    expected_tier: "free"

  existing_premium_user:
    wechat_openid: "test_openid_002"
    nickname: "测试用户二"
    expected_tier: "monthly"
    has_history: true

  referral_test_user:
    wechat_openid: "test_openid_003"
    nickname: "测试用户三"
    referral_code: "wx_test_referrer"
```

### 6.2 Mock Data Setup

**Database Seeding:**
```sql
-- Create test users
INSERT INTO users (user_id, wechat_openid, nickname, subscription_tier) VALUES
('test-user-001', 'test_openid_002', '测试用户二', 'monthly'),
('test-user-002', 'wx_test_referrer', '推荐人', 'annual');

-- Create test subscriptions
INSERT INTO subscriptions (user_id, plan_type, status) VALUES
('test-user-001', 'monthly', 'active'),
('test-user-002', 'annual', 'active');
```

**WeChat API Mocks:**
```python
# Mock WeChat API responses for testing
MOCK_WECHAT_RESPONSES = {
    "valid_code": {
        "openid": "test_openid_001",
        "session_key": "test_session_key"
    },
    "invalid_code": {
        "errcode": 40013,
        "errmsg": "invalid appid"
    },
    "expired_code": {
        "errcode": 40163,
        "errmsg": "code been used"
    }
}
```

---

## 7. Testing Checklist

### 7.1 Pre-Test Checklist

- [ ] WeChat Developer Tools installed and configured
- [ ] Test WeChat accounts prepared
- [ ] Backend API server running
- [ ] Database with test data seeded
- [ ] Network conditions simulator ready
- [ ] Test device matrix available
- [ ] Mock services configured

### 7.2 Test Execution Checklist

**Login Functionality:**
- [ ] New user registration flow
- [ ] Existing user login flow
- [ ] WeChat authorization handling
- [ ] Token generation and storage
- [ ] Error handling scenarios
- [ ] Rate limiting behavior

**Security Testing:**
- [ ] Token encryption verification
- [ ] Session security validation
- [ ] Rate limiting effectiveness
- [ ] Data privacy compliance
- [ ] Authorization bypass attempts

**Performance Testing:**
- [ ] Response time measurements
- [ ] Concurrent user load testing
- [ ] Memory usage monitoring
- [ ] Database performance impact
- [ ] Network efficiency analysis

**Device Compatibility:**
- [ ] iOS device testing
- [ ] Android device testing
- [ ] Different screen sizes
- [ ] Various WeChat versions
- [ ] Network condition variations

### 7.3 Post-Test Checklist

- [ ] Test results documented
- [ ] Issues logged with severity levels
- [ ] Performance metrics recorded
- [ ] Security findings reported
- [ ] Recommendations documented
- [ ] Test environment cleaned up

---

## 8. Issue Reporting Template

### 8.1 Bug Report Format

```markdown
## Bug Report: WX-LOGIN-BUG-XXX

**Test Case:** [Test Case ID]
**Severity:** [Critical/High/Medium/Low]
**Environment:** [Device/OS/WeChat Version]

**Description:**
Brief description of the issue

**Steps to Reproduce:**
1. Step one
2. Step two
3. Step three

**Expected Result:**
What should happen

**Actual Result:**
What actually happened

**Screenshots/Logs:**
[Attach relevant screenshots and log files]

**Additional Information:**
[Any other relevant details]
```

### 8.2 Performance Issue Template

```markdown
## Performance Issue: WX-LOGIN-PERF-XXX

**Metric:** [Response Time/Memory Usage/etc.]
**Measured Value:** [Actual measurement]
**Target Value:** [Expected measurement]
**Test Load:** [Number of concurrent users/requests]

**Environment:**
- Device: [Device details]
- Network: [Network conditions]
- Backend: [Server specifications]

**Analysis:**
[Root cause analysis if available]

**Recommendations:**
[Suggested optimizations]
```

---

## 9. Test Schedule

### 9.1 Testing Timeline

| Phase | Duration | Responsible | Deliverables |
|-------|----------|-------------|--------------|
| Test Environment Setup | 1 day | DevOps | Configured test environment |
| Manual Testing | 2 days | QA Team | Test execution reports |
| Automated Testing | 2 days | Dev Team | Test suite implementation |
| Performance Testing | 1 day | QA Team | Performance benchmarks |
| Security Testing | 1 day | Security Team | Security assessment |
| Bug Fixes | 2-3 days | Dev Team | Issue resolutions |
| Regression Testing | 1 day | QA Team | Final validation |

### 9.2 Test Milestones

**Milestone 1:** Basic login functionality verified
**Milestone 2:** Error handling and edge cases covered
**Milestone 3:** Performance benchmarks met
**Milestone 4:** Security requirements validated
**Milestone 5:** All devices and platforms tested
**Milestone 6:** Production readiness confirmed

---

## 10. Sign-off Criteria

The WeChat login functionality is considered ready for production when:

✅ **Functional Requirements:**
- All manual test cases pass with 100% success rate
- Automated test suite achieves >95% code coverage
- All error scenarios handled gracefully

✅ **Performance Requirements:**
- Login response time <2s (95th percentile)
- System supports 100 concurrent logins
- Memory usage remains stable under load

✅ **Security Requirements:**
- No security vulnerabilities identified
- Rate limiting functions correctly
- Data encryption properly implemented

✅ **Compatibility Requirements:**
- Works on all major devices and WeChat versions
- Graceful degradation on slow networks
- Consistent behavior across platforms

✅ **Documentation:**
- All test cases documented
- Known issues logged and resolved
- Monitoring and alerting configured

---

**Document Version:** 1.0
**Last Updated:** September 16, 2025
**Next Review Date:** October 16, 2025
**Approved By:** [QA Lead], [Development Lead], [Product Owner]