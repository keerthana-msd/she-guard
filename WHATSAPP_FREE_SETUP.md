# FREE WhatsApp Integration (No Twilio Required!)

## Overview

You can send WhatsApp messages **completely FREE** without Twilio! This guide shows 3 free methods:

1. **Meta Cloud API** (RECOMMENDED) - FREE, reliable, 1000 msgs/month
2. **WAHA** (Self-hosted) - FREE, unlimited, needs Docker
3. **CallMeBot** - FREE, simple, guardians must register

## Quick Comparison

| Method | Cost | Setup Time | Reliability | Best For |
|--------|------|------------|-------------|----------|
| **Meta Cloud API** | FREE (1000/mo) | 15 min | ⭐⭐⭐⭐⭐ | Production |
| **WAHA** | FREE (unlimited) | 10 min | ⭐⭐⭐⭐ | Self-hosted |
| **CallMeBot** | FREE | 2 min | ⭐⭐⭐ | Testing |

---

## METHOD 1: Meta Cloud API (RECOMMENDED)

### Why Choose This?
- ✅ **100% FREE** up to 1000 conversations/month
- ✅ **Official Facebook/Meta API**
- ✅ **Most reliable**
- ✅ **Professional appearance**
- ✅ **No server required**

### Setup Steps

#### Step 1: Create Meta App

1. Go to: https://developers.facebook.com/
2. Click **My Apps** → **Create App**
3. Choose **Business** type
4. Enter app name: "SheGuard Safety"
5. Click **Create App**

#### Step 2: Add WhatsApp Product

1. In app dashboard, click **Add Product**
2. Find **WhatsApp** → Click **Set Up**
3. You'll be in WhatsApp setup page

#### Step 3: Get Test Number (Instant)

1. In WhatsApp setup page, you'll see:
   - **Test Phone Number** (provided by Meta)
   - **Phone Number ID**
   - **WhatsApp Business Account ID**

2. Copy the **Phone Number ID** (looks like: `123456789012345`)

#### Step 4: Get Access Token

1. Scroll down to **Temporary access token**
2. Click **Copy** (valid for 24 hours)
3. For permanent token:
   - Go to **Tools** → **Graph API Explorer**
   - Select your app
   - Click **Generate Access Token**
   - Grant permissions: `whatsapp_business_messaging`
   - Copy the token

#### Step 5: Add Test Recipients

1. In WhatsApp setup, find **To** field
2. Click **Add recipient**
3. Enter guardian's phone number (with country code, e.g., +919876543210)
4. Send test message to verify

#### Step 6: Configure .env

Add to your `.env` file:

```bash
# Meta WhatsApp Cloud API (FREE)
META_WHATSAPP_PHONE_ID=your_phone_number_id
META_WHATSAPP_TOKEN=your_access_token
```

Example:
```bash
META_WHATSAPP_PHONE_ID=123456789012345
META_WHATSAPP_TOKEN=EAAJZBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxZD
```

#### Step 7: Test It!

Restart backend and trigger SOS. Guardian should receive WhatsApp!

### Production Setup (After Testing)

1. **Verify Business:**
   - Go to Meta Business Settings
   - Add business information
   - Submit verification documents

2. **Get Your Own Number:**
   - Buy phone number OR use existing WhatsApp Business
   - Link to Meta Business account
   - Verify number

3. **Go Live:**
   - Test number works for 5 recipients
   - Production number = unlimited recipients
   - Still FREE for 1000 conversations/month!

### Cost After Free Tier

- First 1000 conversations: **FREE**
- After 1000: ~$0.005 per message (very cheap!)
- Example: 5000 SOS alerts = ~$20/month

---

## METHOD 2: WAHA (Self-Hosted)

### Why Choose This?
- ✅ **100% FREE forever**
- ✅ **Unlimited messages**
- ✅ **Full control**
- ✅ **No external dependencies**

### Requirements
- Docker installed
- Computer/server running 24/7 (can be your laptop)
- WhatsApp account for the bot

### Setup Steps

#### Step 1: Install Docker

**Windows:**
```bash
# Download from: https://www.docker.com/products/docker-desktop
# Install and restart computer
```

**Mac/Linux:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

#### Step 2: Run WAHA

```bash
docker run -it -p 3000:3000 devlikeapro/waha
```

You'll see:
```
WAHA running on http://localhost:3000
Scan QR code to connect WhatsApp...
```

#### Step 3: Connect WhatsApp

1. Open browser: http://localhost:3000
2. You'll see a QR code
3. Open WhatsApp on your phone:
   - Android: Settings → Linked Devices → Link a Device
   - iPhone: Settings → Linked Devices → Link a Device
4. Scan the QR code
5. WhatsApp is now connected!

#### Step 4: Configure .env

Add to your `.env`:

```bash
# WAHA (Self-hosted WhatsApp)
WAHA_URL=http://localhost:3000
WAHA_SESSION=default
```

If running on server:
```bash
WAHA_URL=http://your-server-ip:3000
WAHA_SESSION=default
```

#### Step 5: Test It!

Restart backend and trigger SOS. Guardian receives WhatsApp!

### Keep WAHA Running

**Option 1: Run in background**
```bash
docker run -d -p 3000:3000 --name waha devlikeapro/waha
```

**Option 2: Auto-start on boot**
```bash
docker run -d --restart=unless-stopped -p 3000:3000 --name waha devlikeapro/waha
```

**Option 3: Docker Compose**

Create `docker-compose.yml`:
```yaml
version: '3'
services:
  waha:
    image: devlikeapro/waha
    ports:
      - "3000:3000"
    restart: unless-stopped
    volumes:
      - ./waha-sessions:/app/.wwebjs_auth
```

Run:
```bash
docker-compose up -d
```

### WAHA Features

- ✅ Send text messages
- ✅ Send images/media
- ✅ Send location
- ✅ Receive messages (two-way)
- ✅ Check message status
- ✅ Multiple sessions

### Troubleshooting WAHA

**QR Code expired:**
```bash
docker restart waha
# Scan new QR code
```

**Connection lost:**
```bash
# Check if container running
docker ps

# Restart if needed
docker restart waha
```

---

## METHOD 3: CallMeBot (Simplest)

### Why Choose This?
- ✅ **No setup on your side**
- ✅ **No server needed**
- ✅ **Works immediately**
- ❌ Each guardian must register
- ❌ Limited message length (1000 chars)

### Setup Steps

#### Step 1: Guardian Registration

Each guardian must:

1. **Save this number:** +34 644 34 71 49
2. **Send WhatsApp message:**
   ```
   I allow callmebot to send me messages
   ```
3. **Receive API key** (looks like: `123456`)
4. **Share API key with you**

#### Step 2: Configure .env

For each guardian, add:

```bash
# CallMeBot API Keys (one per guardian)
CALLMEBOT_KEY_919876543210=123456
CALLMEBOT_KEY_919876543211=789012
```

Format: `CALLMEBOT_KEY_{phone_number}={api_key}`

Remove `+` from phone number.

#### Step 3: Test It!

Restart backend and trigger SOS!

### Limitations

- Maximum 1000 characters per message
- Guardian must register first
- Only works for registered numbers
- Less reliable than other methods

---

## Integration with SOS System

### Update whatsapp_service.py

Replace Twilio calls with free methods:

```python
from backend.services.whatsapp_free_service import send_whatsapp_free, is_whatsapp_free_enabled

def send_whatsapp(phone_number, message, location_link=None):
    """
    Send WhatsApp using FREE methods (no Twilio)
    """
    result = send_whatsapp_free(phone_number, message, location_link)
    
    if result['success']:
        print(f"✅ WhatsApp sent via {result['method']}")
        return True
    else:
        print(f"❌ WhatsApp failed: {result['error']}")
        return False

def is_whatsapp_enabled():
    """
    Check if free WhatsApp is configured
    """
    return is_whatsapp_free_enabled()
```

### Update .env File

Choose ONE method and add to `.env`:

**Option 1: Meta Cloud API (Recommended)**
```bash
META_WHATSAPP_PHONE_ID=your_phone_id
META_WHATSAPP_TOKEN=your_token
```

**Option 2: WAHA**
```bash
WAHA_URL=http://localhost:3000
WAHA_SESSION=default
```

**Option 3: CallMeBot**
```bash
CALLMEBOT_KEY_919876543210=123456
CALLMEBOT_KEY_919876543211=789012
```

### Restart Backend

```bash
# Stop current backend (Ctrl+C)
python run.py
```

---

## Testing

### Test Meta Cloud API

```bash
curl -X POST "https://graph.facebook.com/v18.0/YOUR_PHONE_ID/messages" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "919876543210",
    "type": "text",
    "text": {
      "body": "Test message from SheGuard"
    }
  }'
```

### Test WAHA

```bash
curl -X POST "http://localhost:3000/api/sendText" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "default",
    "chatId": "919876543210@c.us",
    "text": "Test from SheGuard"
  }'
```

### Test CallMeBot

```bash
curl "https://api.callmebot.com/whatsapp.php?phone=919876543210&text=Test&apikey=123456"
```

---

## Backend Logs

When WhatsApp sends successfully:

```
📱 Attempting to send WhatsApp to +919876543210...
Trying Meta Cloud API...
📱 Sending WhatsApp via Meta to: 919876543210
✅ WhatsApp sent via Meta!
   Message ID: wamid.HBgLxxxxxxxxx
✅ WhatsApp sent via Meta Cloud API

SOS Summary:
  SMS sent: 3/3
  Emails sent: 3/3
  WhatsApp sent: 3/3 (Meta Cloud API)
  Total successful: 9
```

---

## Comparison: Twilio vs Free Methods

| Feature | Twilio | Meta Cloud | WAHA | CallMeBot |
|---------|--------|------------|------|-----------|
| **Cost** | $0.005/msg | FREE (1000/mo) | FREE | FREE |
| **Setup** | Easy | Medium | Medium | Very Easy |
| **Reliability** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Limit** | Pay per use | 1000/month | Unlimited | Unlimited |
| **Server** | No | No | Yes | No |
| **Guardian Setup** | No | No | No | Yes |

---

## Recommended Setup

### For Development/Testing
→ **CallMeBot** (2 minutes setup)

### For Small Scale (< 1000 msgs/month)
→ **Meta Cloud API** (FREE forever, most reliable)

### For Large Scale (> 1000 msgs/month)
→ **WAHA** (FREE, unlimited, needs server)

### For Professional/Business
→ **Meta Cloud API** (verified business gets higher limits)

---

## Complete .env Example

```bash
# ============================================
# FREE WhatsApp Options (Choose ONE)
# ============================================

# Option 1: Meta Cloud API (RECOMMENDED)
META_WHATSAPP_PHONE_ID=123456789012345
META_WHATSAPP_TOKEN=EAAJZBxxxxxxxxxxxxxxxZD

# Option 2: WAHA (Self-hosted)
# WAHA_URL=http://localhost:3000
# WAHA_SESSION=default

# Option 3: CallMeBot (Simple)
# CALLMEBOT_KEY_919876543210=123456
# CALLMEBOT_KEY_919876543211=789012

# ============================================
# Other Services (Existing)
# ============================================
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+15138225328

EMAIL_USER=sheguard23@gmail.com
EMAIL_PASSWORD=your_app_password
```

---

## Troubleshooting

### Meta Cloud API Issues

**Error: "Invalid access token"**
```bash
# Token expired - generate new one
# Go to Graph API Explorer → Generate Token
```

**Error: "Recipient not in allowed list"**
```bash
# Add guardian's number in Meta dashboard
# WhatsApp → API Setup → To field
```

### WAHA Issues

**QR code not showing**
```bash
# Check Docker is running
docker ps

# Restart WAHA
docker restart waha

# Open browser: http://localhost:3000
```

**Message not sending**
```bash
# Check WAHA status
curl http://localhost:3000/api/sessions

# Restart session
curl -X POST http://localhost:3000/api/sessions/default/restart
```

### CallMeBot Issues

**"Invalid API key"**
```bash
# Guardian must re-register
# Send "I allow callmebot to send me messages"
# to +34 644 34 71 49
```

---

## Next Steps

1. **Choose your method** (Meta Cloud API recommended)
2. **Follow setup steps** above
3. **Update .env file** with credentials
4. **Restart backend**
5. **Test SOS** - guardian receives WhatsApp!

---

## Summary

✅ **You DON'T need Twilio for WhatsApp!**

🆓 **3 FREE options available:**
1. Meta Cloud API - Best for production
2. WAHA - Best for unlimited messages
3. CallMeBot - Best for quick testing

💰 **Cost comparison:**
- Twilio: $0.005 per message
- Meta Cloud API: FREE (1000/month)
- WAHA: FREE (unlimited)
- CallMeBot: FREE (unlimited)

🚀 **Get started in 10-15 minutes!**

Choose the method that works best for you and follow the setup guide above!
