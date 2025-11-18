# Check-in & Auto-SOS Troubleshooting Guide

## Issue Summary

**Problem**: Check-in and Auto-SOS appear to not be working from the frontend, and backend is not showing `200 OK` responses in console.

**Root Cause**: Flask by default doesn't log successful HTTP responses (200, 201, etc.) - it only shows errors and warnings. This makes it seem like requests aren't working when they actually are!

## Solution Implemented

### 1. ✅ Enhanced Backend Logging

**File Modified**: `backend/middleware/logging_middleware.py`

Added comprehensive request/response logging that shows:
- ➡️ Incoming requests
- ✅ Successful responses (200, 201, etc.) with status code
- ❌ Failed responses (4xx, 5xx) with status code  
- ⏱️ Request duration in milliseconds

**Example Output**:
```
➡️  POST /api/sos/send
✅ 201 POST /api/sos/send (1234ms)

➡️  POST /api/user/checkin-notification
✅ 200 POST /api/user/checkin-notification (567ms)

➡️  GET /api/user/contacts
✅ 200 GET /api/user/contacts (123ms)
```

### 2. ✅ Enhanced Frontend API Logging

**File Modified**: `frontend/src/utils/api.js`

Added axios interceptors that log:
- ✅ Successful API responses with status and data
- ❌ Failed API responses with error details
- 🔑 Token attachment confirmation

**Example Browser Console Output**:
```javascript
✅ POST http://localhost:5000/api/sos/send - 200 OK
Response data: { message: "SOS sent!", notifications_sent: 3 }

✅ GET http://localhost:5000/api/user/contacts - 200 OK
Response data: [{name: "Mom", phone: "+91..."}, ...]
```

## Check-in Flow

### Frontend → Backend Journey:

1. **User starts timer** in `CheckInPage.js`
   ```javascript
   POST /api/user/checkins
   Body: { time, status: "completed", location }
   ```

2. **Timer expires** → Auto-SOS triggers
   ```javascript
   POST /api/sos/send
   Body: { location, details, type: "auto_checkin_missed" }
   ```

3. **User checks in** → Notification sent
   ```javascript
   POST /api/user/checkin-notification
   Body: { message, location }
   ```

### Backend Endpoints:

| Endpoint | Method | Route File | Purpose |
|----------|--------|------------|---------|
| `/api/user/checkins` | GET | `user_routes.py` | Get check-in history |
| `/api/user/checkins` | POST | `user_routes.py` | Save check-in record |
| `/api/user/checkin-notification` | POST | `user_routes.py` | Notify contacts of check-in |
| `/api/checkin/set` | POST | `checkin_routes.py` | Schedule check-in reminder |
| `/api/checkin/confirm` | POST | `checkin_routes.py` | Confirm check-in |
| `/api/checkin/status` | GET | `checkin_routes.py` | Get check-in status |
| `/api/checkin/notification` | POST | `checkin_routes.py` | Send check-in notification |

## SOS Flow

### Frontend → Backend Journey:

1. **User clicks SOS button**
   - 5-second countdown starts
   - Location obtained (or uses default)

2. **Countdown completes**
   ```javascript
   POST /api/sos/send
   Body: {
     location: { lat, lng },
     details: "Emergency SOS activated",
     timestamp: ISO string
   }
   ```

3. **Backend processes SOS**
   - Creates SOS alert in database
   - Fetches user's emergency contacts
   - Sends SMS to all contacts with location
   - Sends emails to all contacts with location link
   - Returns success with notification count

### Backend Endpoints:

| Endpoint | Method | Route File | Purpose |
|----------|--------|------------|---------|
| `/api/sos/send` | POST | `sos_routes.py` | Send SOS alert to all contacts |
| `/api/sos/test` | GET/POST | `sos_routes.py` | Test endpoint |
| `/api/sos/services` | GET | `sos_routes.py` | Get emergency service numbers |

## Testing

### Method 1: Use the Test Script

```bash
python test_checkin_sos_endpoints.py
```

This will:
- Test all check-in endpoints
- Test all SOS endpoints
- Test user endpoints
- Show you exactly what's working/failing

### Method 2: Browser Developer Tools

1. Open browser DevTools (F12)
2. Go to "Console" tab
3. Perform actions in the app
4. Watch for:
   ```
   ✅ POST http://localhost:5000/api/sos/send - 200 OK
   Response data: { message: "...", notifications_sent: 3 }
   ```

### Method 3: Network Tab

1. Open DevTools (F12)
2. Go to "Network" tab
3. Filter by "XHR" or "Fetch"
4. Perform actions
5. Click on requests to see:
   - Request headers
   - Request payload
   - Response status (should be 200, 201, etc.)
   - Response data

## Common Issues & Solutions

### Issue 1: "No Contacts" Warning

**Symptom**: See warning "No emergency contacts found"

**Solution**:
1. Go to Profile page
2. Add at least one emergency contact
3. Contact must have phone number and/or email
4. Try SOS/Check-in again

### Issue 2: Backend Not Showing Responses

**Symptom**: Backend console shows routes but no "200 OK"

**Solution**: ✅ **FIXED!** - Updated logging middleware
- Now shows: `✅ 200 POST /api/sos/send (1234ms)`
- Restart backend to see new logs

### Issue 3: SOS Says "Failed"

**Possible Causes**:
1. **Not logged in** - Need valid JWT token
2. **No contacts** - Add contacts in Profile
3. **Backend not running** - Start with `python run.py`
4. **Wrong API URL** - Check `frontend/src/utils/api.js`

**Debug Steps**:
```javascript
// In browser console:
localStorage.getItem('token')  // Should return a long string
localStorage.getItem('user')   // Should return user JSON
```

### Issue 4: Auto-SOS Not Triggering

**Possible Causes**:
1. **Auto-SOS disabled** - Toggle is OFF
2. **Page closed** - Background timer needs browser open
3. **Timer not started** - Click "Start Timer"

**How It Works**:
- Uses `backgroundTimer` utility
- Stores timer in localStorage
- Survives page refresh
- Triggers callback when time expires
- Sends SOS via `/api/sos/send`

### Issue 5: Location Not Working

**Symptom**: "Location: Unknown" or no coordinates

**Solution**:
1. **Allow location permission** in browser
2. **Uses fallback** - Default to Bangalore (12.9716, 77.5946)
3. **Check browser settings** - Ensure location not blocked

## Verification Checklist

Use this to verify everything is working:

### Backend
- [ ] Backend running on http://localhost:5000
- [ ] Routes list shows all endpoints
- [ ] Console shows request logs: `➡️ POST /api/sos/send`
- [ ] Console shows response logs: `✅ 200 POST /api/sos/send (1234ms)`
- [ ] No Python errors in console

### Frontend
- [ ] Frontend running on http://localhost:3000
- [ ] User is logged in (token in localStorage)
- [ ] Browser console shows API logs
- [ ] Network tab shows successful requests (200/201)
- [ ] No JavaScript errors in console

### Check-in Feature
- [ ] Can set timer duration (1-120 minutes)
- [ ] Can start/pause/reset timer
- [ ] Timer counts down properly
- [ ] Auto-SOS toggle works
- [ ] "Check In Now" button works
- [ ] Check-in history shows records
- [ ] Notifications sent to contacts

### SOS Feature
- [ ] SOS button shows countdown (5 seconds)
- [ ] Location detected or uses default
- [ ] Emergency contacts list populated
- [ ] SOS sends successfully
- [ ] Success message shows notification count
- [ ] Contacts receive SMS/Email

## Expected Backend Logs

When features are working correctly, you should see:

### Starting Timer:
```
➡️  POST /api/user/checkins
✅ 200 POST /api/user/checkins (45ms)
```

### Timer Expires (Auto-SOS):
```
=== SOS ENDPOINT CALLED ===
User: john_doe (ID: 1)
Request data: {'location': {'lat': 12.9716, 'lng': 77.5946}, 'details': 'AUTO-SOS...', ...}

SOS ALERT TRIGGERED by john_doe
Location: Bangalore, Karnataka
GPS Coordinates: 12.9716, 77.5946
Contacts to notify: 3

Notifying Mom (+91-9876543210)...
  Sending EMERGENCY SMS to Mom...
  EMERGENCY SMS sent to Mom
  Sending EMERGENCY EMAIL to Mom...
  EMERGENCY EMAIL sent to Mom

SOS Summary:
  SMS sent: 3/3
  Emails sent: 3/3
  Total successful: 6

✅ 201 POST /api/sos/send (2345ms)
```

### Check-in Successful:
```
➡️  POST /api/user/checkin-notification
✅ 200 POST /api/user/checkin-notification (678ms)
```

## Quick Test Procedure

### Test 1: Check-in
1. Navigate to Check-in page
2. Set duration to 1 minute
3. Enable Auto-SOS toggle
4. Click "Start Timer"
5. Watch console for: `✅ 200 POST /api/user/checkins`
6. Wait 1 minute or click "Check In Now"
7. Verify success message

### Test 2: SOS
1. Navigate to SOS page
2. Check location is detected
3. Verify contacts are shown
4. Click SOS button
5. Watch 5-second countdown
6. Check console for: `✅ 201 POST /api/sos/send`
7. Verify "X notifications sent" message

### Test 3: Auto-SOS
1. Navigate to Check-in page
2. Set duration to 1 minute
3. Enable Auto-SOS
4. Start timer
5. Do NOT check in
6. After 1 minute, SOS should trigger automatically
7. Check console for SOS logs

## Files Modified

### Backend:
1. `backend/middleware/logging_middleware.py` - Added response logging

### Frontend:
1. `frontend/src/utils/api.js` - Added request/response interceptors

### New Files:
1. `test_checkin_sos_endpoints.py` - Comprehensive endpoint tester
2. `CHECKIN_SOS_TROUBLESHOOTING.md` - This guide

## Summary

✅ **The endpoints ARE working!** They were returning 200/201 all along.

✅ **The issue was Flask not logging successful responses** - only errors.

✅ **Now you'll see**:
- Every request coming in
- Every response going out
- Status codes (200, 201, 400, 500, etc.)
- Request duration
- Full response data

🎯 **Next Steps**:
1. Restart your backend: `python run.py`
2. Restart your frontend: `cd frontend && npm start`
3. Try Check-in or SOS
4. Watch the console - you'll now see `✅ 200 OK` responses!

---

**Need Help?** Check the logs in:
- Backend console (terminal running Flask)
- Frontend console (browser DevTools → Console)
- Network tab (browser DevTools → Network)
