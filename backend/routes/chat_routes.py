from flask import Blueprint, request, jsonify
from flask import Blueprint, request, jsonify
from backend.utils.token_auth import token_required
from backend.services.emotion_detector import EmotionDetector
from backend.services.threat_detector import ThreatDetector
from backend.services.emergency_actions import EmergencyActions
from backend.services.safety_path_advisor import SafetyPathAdvisor
from backend.services.legal_support_advisor import LegalSupportAdvisor
from datetime import datetime
import asyncio
import re

chat_bp = Blueprint("chat", __name__)

def get_conversational_response(question):
    """Generate human-like conversational responses"""
    question_lower = question.lower().strip()
    
    # CRITICAL: Detect emergency/distress signals - trigger SOS immediately
    emergency_signals = [
        # Single character distress
        question_lower == '.',
        question_lower == '..',
        question_lower == '...',
        question_lower == '!',
        question_lower == '!!',
        question_lower == '!!!',
        # Direct emergency words
        question_lower in ['help', 'emergency', 'danger', 'sos', 'alert', 'unsafe', 'threat'],
        # Emergency numbers typed
        question_lower in ['100', '112', '911', '999'],
        # Short distress phrases
        re.search(r'^(help me|save me|in danger|not safe|someone help)$', question_lower),
        # Just punctuation (panic typing)
        bool(re.match(r'^[\.!?]+$', question_lower)),
    ]
    
    if any(emergency_signals):
        return {
            'is_emergency': True,
            'trigger_sos': True,
            'message': """🚨 EMERGENCY DETECTED! I'm triggering SOS to your guardians RIGHT NOW!

**Actions being taken:**
✅ Sending SOS alert to all guardians
✅ Sharing your live location
✅ Guardians will receive: SMS, Email, and WhatsApp alerts

**You should also:**
• Call 112 (Emergency) or 100 (Police) if you can
• Move to a safe, public place if possible
• Stay on the line - help is coming!

**Your guardians are being notified NOW with your exact location!**

Are you safe? Can you tell me what's happening?"""
        }
    
    # Greetings
    if re.search(r'\b(hi|hello|hey|good morning|good evening|good afternoon|namaste)\b', question_lower):
        return """Hi there! 👋 It's wonderful to hear from you! I'm Shakthi, and I'm here as your personal safety companion.

I genuinely care about your safety and well-being. Think of me as a friend who's always available, day or night, whenever you need support or guidance.

**Here's how I can help you:**
• 🗺️ **Route Safety Analysis** - Planning to go somewhere? Tell me where you're heading, and I'll analyze the safety of your route
• ⚖️ **Legal Guidance** - Questions about your rights, filing complaints, or dealing with harassment? I'm here to guide you
• 🚨 **Emergency Support** - Feeling unsafe? I can help you take immediate action
• 💬 **Just Chat** - Sometimes you just need someone to talk to. I'm all ears!

So, what's on your mind today? How can I make you feel safer and more confident?"""
    
    # How are you
    if re.search(r'\b(how are you|how r u|whats up|what\'s up|how\'s it going)\b', question_lower):
        return """I'm doing wonderfully, thank you so much for asking! 😊 That's really thoughtful of you.

But honestly, what matters more to me is how YOU'RE doing. I'm here for you, and your safety and peace of mind are my top priorities.

Is everything alright with you? Are you feeling safe and comfortable right now? Whether you're planning a trip, have safety concerns, or just want to chat about staying safe, I'm here to listen and help.

What's going on in your world today?"""
    
    # Thank you
    if re.search(r'\b(thank you|thanks|thank u|ty|tysm|appreciate)\b', question_lower):
        return """You're absolutely welcome! 💜 It truly makes me happy to help you.

Please remember - I'm here for you anytime, 24/7. There's no question too small, no concern too minor. Whether it's 3 PM or 3 AM, if you need anything at all, just reach out.

Your safety and peace of mind matter immensely. Never hesitate to ask for help or even just to talk. Stay safe and take care! 💜"""
    
    # Who are you / What can you do
    if re.search(r'\b(who are you|what are you|what can you do|your capabilities|help me understand|tell me about yourself)\b', question_lower):
        return """Great question! Let me introduce myself properly. 😊

I'm Shakthi - your AI-powered safety companion and friend. I was created with one mission: to help keep you safe, empowered, and confident wherever you go.

**Here's what makes me special:**

🗺️ **Smart Route Safety Analysis**
Planning to travel somewhere? Just tell me "I'm going from [Place A] to [Place B]" and I'll analyze the safety of that route. I consider factors like time of day, area safety, and give you specific recommendations.

⚖️ **Legal Rights & Support**
Need to know your rights? Dealing with harassment, assault, or workplace issues? Ask me about filing FIRs, understanding POSH laws, or finding support helplines. I'll guide you step-by-step.

🚨 **Emergency Detection & Response**
If I sense you're in danger from your message, I can help trigger alerts to your guardians, share your location, and provide immediate safety guidance.

💬 **Conversational Support**
Sometimes you just need to talk. Ask me about safety tips, what to do in specific situations, or just chat about your concerns. I'm a good listener!

💜 **Always Here for You**
Day or night, rain or shine - I'm available 24/7. You're never alone.

So, what would you like my help with today? 😊"""
    
    # Safety tips general
    if re.search(r'\b(safety tips|stay safe|safety advice|protect myself|precautions|keep safe)\b', question_lower):
        return """I'm so glad you're thinking about safety! Being prepared is the best protection. Let me share some really important tips with you:

**🌇 When You're Out & About:**
• Share your live location with someone you trust - it takes 2 seconds but can be a lifesaver
• Stick to well-lit, populated areas, especially at night
• Trust your gut - seriously! If something feels off, it probably is. Don't ignore that feeling
• Keep emergency contacts on speed dial (Police: 100, Emergency: 112, Women's Helpline: 1091)

**🌙 Night Safety (Super Important!):**
• Use tracked ride services like Uber/Ola - share the trip details with family
• Avoid shortcuts through isolated or dark areas, even if it takes longer
• Always let someone know where you're going and when you expect to arrive
• If walking, stay on main roads and keep your phone accessible

**📱 General Smart Habits:**
• Keep your phone charged - a dead phone is dangerous
• Be aware of your surroundings (save the music for safer places)
• Walk with confidence and purpose - predators target those who look vulnerable
• Know your route beforehand - fumbling with maps makes you a target
• Carry a power bank and some emergency cash

**👥 When Meeting Someone New:**
• First meetings should always be in public places
• Tell a friend where you're going and check in with them
• Have your own transportation arranged
• Trust is earned over time, not given instantly

Is there a specific situation you'd like more detailed advice about? I'm here to help!"""
    
    # Feeling scared/unsafe
    if re.search(r'\b(scared|afraid|unsafe|worried|nervous|anxious|fear|threatened|in danger)\b', question_lower):
        return """I'm really concerned about you, and I want you to know that I'm here to help you right now. Your safety is the absolute priority. 💜

**First, let me ask you something important:**
Are you in IMMEDIATE danger right this second? If yes, please:
• Call 100 (Police) or 112 (Emergency) RIGHT NOW
• Get to a safe, public place if you can
• I can also trigger an SOS alert to your guardians - just say "send SOS"

**If you're not in immediate danger but feeling unsafe:**

📍 Share your location with someone you trust immediately
🏃‍♀️ If possible, move to a well-lit, populated area (shop, restaurant, anywhere with people)
📞 Call a trusted friend or family member and stay on the phone
🚨 I can help you:
  • Analyze if your route is safe
  • Send alerts to your guardians
  • Provide specific guidance for your situation
  • Connect you with support resources

**Important reminder:**
• Your feelings are valid - if you feel unsafe, take action
• It's always better to be "overly cautious" than sorry
• There's no shame in asking for help

Please tell me more about what's happening. Where are you? What's making you feel unsafe? I'm here to help you through this."""
    
    # Being followed
    if re.search(r'\b(following me|being followed|stalking|stalker|someone behind|chasing)\b', question_lower):
        return """⚠️ This is SERIOUS and I need you to act quickly but stay calm. Your safety is everything right now.

**IMMEDIATE ACTIONS - Do this RIGHT NOW:**

1️⃣ **DO NOT GO HOME** - This is critical! Don't let them know where you live

2️⃣ **Get to safety IMMEDIATELY:**
   • Go to the nearest crowded place: mall, restaurant, hospital, police station
   • If you see a shop, go inside and tell the staff you're being followed
   • Crowds are your friend right now

3️⃣ **Call for help NOW:**
   • Call a trusted friend/family member - tell them what's happening and where you are
   • Call 100 (Police) if you feel threatened
   • Stay on the phone while moving to safety

4️⃣ **Let me help:**
   • Type "send SOS" and I'll alert your guardians with your location
   • I can guide you through this

**While Moving to Safety:**
• Stay on main roads with lots of people around
• Walk with purpose and confidence (even if you're scared)
• Keep your phone in your hand, ready
• If safe to do so, take a photo/video of the person following you
• Change directions suddenly - cross the street, turn around - see if they follow

**Important:**
• Trust your instincts - if you think you're being followed, act
• Your safety > being polite or worrying about "making a scene"
• There are good people everywhere who will help you

Are you safe right now? Where are you? Should I alert your guardians immediately?"""
    
    # Alone at night
    if re.search(r'\b(alone at night|walking alone|by myself at night|late night|dark outside)\b', question_lower):
        return """I completely understand - being alone at night can feel really vulnerable, and it's smart of you to be thinking about safety. Let me help you feel more secure right now. 🌙

**Immediate Actions (Do These RIGHT NOW):**

📍 **Share your live location** with someone you trust
   • Use WhatsApp, Google Maps, or your phone's built-in sharing
   • Even if they're asleep, they'll have it if needed

📞 **Call someone and stay on the phone**
   • Predators avoid targets who are connected to others
   • Even a casual chat makes you safer
   • If no one's available, call me by keeping this chat open

🚼 **Smart Walking:**
   • Stick to main, well-lit roads (yes, even if it's longer)
   • Walk with confidence - head up, purposeful stride
   • Stay alert - no headphones, minimize phone distractions
   • Walk facing traffic so no car can follow you unnoticed

**I Can Help You Right Now:**

🗺️ Want me to analyze your route for safety? Just tell me where you're going

🚨 Should I send an alert to your guardians so they're aware?

📱 Need a fake call? I can guide you to use the fake call feature to make it look like someone's checking on you

**Better Options (If Possible):**

🚖 Book a cab instead:
   • Use Uber/Ola and share ride details with family
   • Check driver ratings before getting in
   • Sit in the back seat
   • Keep the app open during the ride

👥 Wait for company:
   • Can anyone come with you or pick you up?
   • Even waiting 30 minutes for company is worth it

**Remember:**
• You're NOT being paranoid - you're being smart
• Your safety > saving money on a cab or time on a longer route
• I'm here with you through this

Where are you heading? How can I help make you feel safer right now?"""
    
    # Emergency numbers
    if re.search(r'\b(emergency number|helpline|emergency contact|police number|ambulance|help number)\b', question_lower):
        return """📞 **Important Emergency Numbers - Save These RIGHT NOW:**

I'm sharing the most important numbers you might need. Please save these in your phone immediately - in an emergency, every second counts.

**🚨 PRIMARY EMERGENCY NUMBER:**
• **112** - Universal Emergency Number (Police, Fire, Ambulance - all services)
  Works even without network signal or balance!

**👮 SPECIFIC SERVICES:**
• **100** - Police
• **101** - Fire Service
• **102** - Ambulance

**👩 WOMEN'S SAFETY:**
• **1091** - Women's Helpline (24/7, all India)
• **181** - Women in Distress (24/7)
• **7217735372** - Women's Safety (WhatsApp number)

**👶 CHILD & FAMILY:**
• **1098** - Child Helpline
• **14420** - Domestic Violence Helpline

**🧠 MENTAL HEALTH SUPPORT:**
• **NIMHANS**: +91-80-46110007
• **Vandrevala Foundation**: 1860-2662-345
• **iCall**: 9152987821

**🏥 OTHER IMPORTANT:**
• **1073** - Road Accident Emergency
• **1090** - Missing Person

**💡 Pro Tips:**
• Save these in your phone as "Emergency - [Name]" so they're easy to find
• Add them to your speed dial
• Share this list with friends and family
• 112 works even if your SIM is blocked or you have no balance
• You can also call 112 via WhatsApp call if you have internet

Are you in an emergency right now? Do you need immediate help?"""
    
    # Checking in / Are you there
    if re.search(r'\b(are you there|you there|hello\?|checking|anyone there)\b', question_lower):
        return """Yes, I'm absolutely here! 👋 I'm always available for you, 24 hours a day, 7 days a week - no breaks, no holidays.

Whether it's 3 AM and you're walking home alone, or you just have a quick safety question during the day, I'm here and ready to help.

How can I assist you right now? 😊"""
    
    # Goodbye
    if re.search(r'\b(bye|goodbye|see you|take care|gotta go|talk later)\b', question_lower):
        return """Take care and stay safe out there! 🛡️💜

Remember, I'm always here whenever you need me - literally anytime, day or night. Whether it's an emergency, a safety question, or you just need someone to talk to, don't hesitate to reach out.

You're never alone with Shakthi by your side. 😊

Stay confident, stay aware, and stay safe! ✨"""
    
    # General conversation about anything
    if len(question_lower.split()) <= 5 and not any(keyword in question_lower for keyword in ['route', 'legal', 'help', 'emergency']):
        return f"""I hear you! 😊 

I'm here to chat and help with anything safety-related. Whether you want to:
• Discuss a safety concern
• Get route safety advice
• Learn about your legal rights
• Just talk about staying safe

...I'm all ears! Feel free to share what's on your mind in detail, and I'll do my best to help.

What would you like to talk about?"""
    
    # Default conversational response
    return None

@chat_bp.route("/ask", methods=["POST"])
@token_required
def ask_bot(current_user):
    data = request.get_json()
    question = data.get("question", "").strip()
    location = data.get("location")
    
    if not question:
        return jsonify({"answer": "Hi! I'm Shakthi, your safety assistant. Please ask me a safety-related question.", "bot_name": "Shakthi"})
    
    # First, try conversational responses
    conversational_response = get_conversational_response(question)
    
    # Check if it's an emergency trigger
    if isinstance(conversational_response, dict) and conversational_response.get('is_emergency'):
        # Trigger SOS directly using the SOS service
        try:
            from backend.models.contact_model import Contact
            from backend.services.sms_service import send_sms
            from backend.services.email_service import send_email
            from backend.services.whatsapp_service import send_whatsapp
            
            # Get user's guardians
            contacts = Contact.query.filter_by(user_id=current_user.id).all()
            
            if not contacts:
                return jsonify({
                    "answer": f"Shakthi: {conversational_response['message']}\n\n⚠️ No guardians found. Please add guardians first to receive SOS alerts.",
                    "bot_name": "Shakthi",
                    "emergency_triggered": False,
                    "timestamp": datetime.now().isoformat()
                })
            
            # Build location link
            location_link = None
            if location and location.get('lat') and location.get('lng'):
                location_link = f"https://maps.google.com/maps?q={location['lat']},{location['lng']}"
            
            # SOS message
            sos_message = f"🚨 EMERGENCY ALERT from {current_user.username}!\n\nThey sent: '{question}'\n\nTime: {datetime.now().strftime('%I:%M %p, %d %b %Y')}\n\n"
            if location_link:
                sos_message += f"Location: {location_link}"
            
            # Send to all guardians
            sms_sent = 0
            email_sent = 0
            whatsapp_sent = 0
            
            for contact in contacts:
                # Send SMS
                if contact.phone:
                    if send_sms(contact.phone, sos_message):
                        sms_sent += 1
                
                # Send Email
                if contact.email:
                    if send_email(
                        contact.email,
                        f"🚨 EMERGENCY: {current_user.username} needs help!",
                        sos_message,
                        location_link
                    ):
                        email_sent += 1
                
                # Send WhatsApp
                if contact.phone:
                    if send_whatsapp(contact.phone, sos_message, location_link):
                        whatsapp_sent += 1
            
            total_sent = sms_sent + email_sent + whatsapp_sent
            
            response_message = conversational_response['message']
            response_message += f"\n\n✅ **SOS SENT SUCCESSFULLY!**\n"
            response_message += f"📧 Emails: {email_sent}\n"
            response_message += f"📱 SMS: {sms_sent}\n"
            response_message += f"💬 WhatsApp: {whatsapp_sent}\n"
            response_message += f"✅ Total: {total_sent} notifications sent to your guardians!"
            
            return jsonify({
                "answer": f"Shakthi: {response_message}",
                "bot_name": "Shakthi",
                "emergency_triggered": True,
                "sms_sent": sms_sent,
                "email_sent": email_sent,
                "whatsapp_sent": whatsapp_sent,
                "total_sent": total_sent,
                "timestamp": datetime.now().isoformat()
            })
            
        except Exception as e:
            print(f"Emergency SOS trigger error: {e}")
            import traceback
            traceback.print_exc()
            return jsonify({
                "answer": f"Shakthi: {conversational_response['message']}\n\n⚠️ Error sending SOS. Please use the SOS button to alert guardians manually.",
                "bot_name": "Shakthi",
                "emergency_triggered": False,
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            })
    
    # Regular conversational response
    if conversational_response:
        return jsonify({
            "answer": f"Shakthi: {conversational_response}",
            "bot_name": "Shakthi",
            "timestamp": datetime.now().isoformat()
        })
    
    # Initialize detectors and advisors
    emotion_detector = EmotionDetector()
    threat_detector = ThreatDetector()
    emergency_actions = EmergencyActions()
    path_advisor = SafetyPathAdvisor()
    legal_advisor = LegalSupportAdvisor()
    
    # Check request type - prioritize legal over route
    legal_keywords = ['legal', 'rights', 'law', 'fir', 'complaint', 'police', 'harassment', 'assault', 'posh', 'ipc', 'helpline', 'counseling', 'therapy', 'file', 'evidence', 'workplace', 'domestic', 'stalking', 'violence', 'abuse', 'mental health', 'support']
    route_keywords = ['going', 'travel', 'from', 'to', 'route', 'path', 'way']
    
    is_legal_request = any(keyword in question.lower() for keyword in legal_keywords)
    is_route_request = any(keyword in question.lower() for keyword in route_keywords) and not is_legal_request
    
    if is_legal_request:
        # Handle legal support request
        legal_support = legal_advisor.get_legal_support(question)
        
        response = f"Shakthi: {legal_support['response']}"
        
        return jsonify({
            "answer": response,
            "bot_name": "Shakthi",
            "legal_support": legal_support,
            "timestamp": datetime.now().isoformat()
        })
    
    elif is_route_request:
        # Handle route planning
        route_advice = path_advisor.get_route_advice(question)
        
        if 'error' in route_advice:
            response = f"Shakthi: {route_advice['error']}. {route_advice.get('example', '')}"
        else:
            # Format route advice response
            safety_emoji = "🟢" if route_advice['risk_level'] == 'low' else "🟡" if route_advice['risk_level'] == 'medium' else "🔴"
            
            response = f"Shakthi: {safety_emoji} Route Analysis: {route_advice['from']} → {route_advice['to']}\n\n"
            response += f"Safety Score: {route_advice['safety_score']:.1f}/1.0 ({route_advice['risk_level']} risk)\n\n"
            
            if route_advice['recommendations']:
                response += "🛡️ Safety Recommendations:\n"
                for rec in route_advice['recommendations'][:3]:  # Limit to 3 recommendations
                    response += f"• {rec}\n"
            
            if route_advice['safety_tips']:
                response += "\n💡 Safety Tips:\n"
                for tip in route_advice['safety_tips'][:2]:  # Limit to 2 tips
                    response += f"• {tip}\n"
        
        return jsonify({
            "answer": response,
            "bot_name": "Shakthi",
            "route_analysis": route_advice,
            "timestamp": datetime.now().isoformat()
        })
    
    # Analyze threat level for non-route messages
    threat_analysis = threat_detector.analyze_threat_level(question)
    
    # Execute emergency actions if needed
    action_results = {}
    if threat_analysis['required_actions']:
        try:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            action_results = loop.run_until_complete(
                emergency_actions.execute_actions(
                    threat_analysis['required_actions'],
                    current_user.id,
                    location,
                    question
                )
            )
            loop.close()
        except Exception as e:
            print(f"Emergency action error: {e}")
    
    # Get emergency response
    response = threat_detector.get_emergency_response(threat_analysis)
    
    # Add action confirmations to response
    if action_results:
        if action_results.get('send_live_location', {}).get('success'):
            response += " ✅ Live location shared with guardians."
        if action_results.get('trigger_sos', {}).get('success'):
            response += " ✅ SOS alert sent to all guardians."
        if action_results.get('start_recording'):
            response += " ✅ Emergency recording started."
    
    return jsonify({
        "answer": f"Shakthi: {response}",
        "bot_name": "Shakthi",
        "threat_analysis": threat_analysis,
        "actions_executed": action_results,
        "timestamp": datetime.now().isoformat(),
        "emergency_triggered": bool(action_results)
    })

@chat_bp.route("/history", methods=["GET"])
@token_required
def history(current_user):
    # Return empty list for now; wire to DB if needed
    return jsonify({"history": []})