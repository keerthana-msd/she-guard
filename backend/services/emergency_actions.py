import asyncio
from datetime import datetime
from backend.services import sms_service
from backend.services import email_service
from backend.models.contact_model import Contact
from backend.models.user_model import User

class EmergencyActions:
    def __init__(self):
        pass

    async def execute_actions(self, actions, user_id, location=None, context=""):
        """Execute emergency actions based on threat analysis"""
        print(f"🎯 DEBUG: Executing actions {actions} for user {user_id}")
        print(f"📍 Location data: {location}")
        print(f"📝 Context: {context}")
        
        results = {}
        
        for action in actions:
            print(f"🔄 Executing action: {action}")
            try:
                if action == 'trigger_sos':
                    results[action] = await self._trigger_sos(user_id, location, context)
                elif action == 'send_live_location':
                    results[action] = await self._send_live_location(user_id, location, context)
                elif action == 'start_recording':
                    results[action] = await self._start_recording(user_id)
                elif action == 'notify_guardians_immediately':
                    results[action] = await self._notify_guardians_immediately(user_id, location, context)
                elif action == 'notify_guardians_discreetly':
                    results[action] = await self._notify_guardians_discreetly(user_id, location, context)
                elif action == 'immediate_location_ping':
                    results[action] = await self._immediate_location_ping(user_id, location)
                elif action == 'silent_mode_sos':
                    results[action] = await self._silent_mode_sos(user_id, location, context)
                
                print(f"✅ Action {action} completed: {results[action]}")
            except Exception as e:
                print(f"❌ Action {action} failed: {str(e)}")
                results[action] = {'success': False, 'error': str(e)}
        
        print(f"📊 All actions completed: {results}")
        return results

    async def _trigger_sos(self, user_id, location, context):
        """Trigger full SOS alert"""
        try:
            print(f"🚨 DEBUG: Triggering SOS for user_id: {user_id}")
            user = User.query.get(user_id)
            contacts = Contact.query.filter_by(user_id=user_id).all()
            
            print(f"🔍 DEBUG: Found {len(contacts)} contacts for SOS")
            if not contacts:
                print(f"❌ No emergency contacts found for user {user_id}")
                return {'success': False, 'error': 'No emergency contacts found'}
            
            # Get current location
            if not location and hasattr(user, 'last_known_location'):
                location = user.last_known_location
            
            location_text = "Location unavailable"
            map_url = None
            if location:
                location_text = f"GPS: {location.get('lat', 'N/A')}, {location.get('lng', 'N/A')}"
                map_url = f"https://maps.google.com/maps?q={location.get('lat')},{location.get('lng')}"
                if location.get('address'):
                    location_text += f"\nAddress: {location['address']}"
            
            print(f"📍 Location for SOS: {location_text}")
            
            # Send emergency messages
            sms_results = []
            email_results = []
            
            for contact in contacts:
                print(f"🚨 Sending SOS to: {contact.name} ({contact.email})")
                
                # Emergency SMS
                sms_message = f"🚨 EMERGENCY ALERT\n{user.name} needs immediate help!\nTime: {datetime.now().strftime('%H:%M')}\n{location_text}\nContext: {context[:50]}...\nRESPOND NOW!"
                
                sms_result = {'success': sms_service.send_sms(contact.phone, sms_message)}
                sms_results.append(sms_result)
                
                # Emergency Email with enhanced formatting
                email_subject = f"🚨 CRITICAL EMERGENCY: {user.name} needs immediate help"
                email_body = f"""
                <div style="background: #fee; padding: 20px; border-left: 5px solid #f00; font-family: Arial, sans-serif;">
                <h1 style="color: #d00; margin-top: 0;">🚨 CRITICAL EMERGENCY ALERT</h1>
                <p style="font-size: 18px; font-weight: bold; color: #d00;">{user.name} has triggered an emergency alert and needs IMMEDIATE assistance.</p>
                <hr style="border: 1px solid #f00;">
                <p><strong>⏰ Time:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
                <p><strong>📍 Location:</strong> {location_text}</p>
                {f'<p><strong>🗺️ Map Link:</strong> <a href="{map_url}" target="_blank" style="color: #0066cc; font-weight: bold;">Click to view exact location on Google Maps</a></p>' if map_url else ''}
                <p><strong>📝 Context:</strong> {context}</p>
                <hr style="border: 1px solid #f00;">
                <p style="font-size: 16px; font-weight: bold; color: #d00;">⚠️ IMMEDIATE ACTION REQUIRED:</p>
                <ul style="color: #d00;">
                    <li>Contact {user.name} immediately</li>
                    <li>Call emergency services if needed</li>
                    <li>Go to their location if safe to do so</li>
                </ul>
                <p style="font-size: 12px; color: #666;">This is an automated emergency alert from She Guard Safety System.</p>
                </div>
                """
                
                email_result = {'success': email_service.send_email(contact.email, email_subject, email_body, map_url)}
                email_results.append(email_result)
                
                if email_result['success']:
                    print(f"✅ SOS email sent to {contact.name}")
                else:
                    print(f"❌ Failed to send SOS email to {contact.name}")
            
            sms_count = sum(1 for r in sms_results if r.get('success'))
            email_count = sum(1 for r in email_results if r.get('success'))
            
            print(f"📊 SOS Summary: {email_count} emails, {sms_count} SMS sent to {len(contacts)} contacts")
            
            return {
                'success': True,
                'sms_sent': sms_count,
                'emails_sent': email_count,
                'total_contacts': len(contacts)
            }
            
        except Exception as e:
            print(f"❌ SOS trigger error: {str(e)}")
            return {'success': False, 'error': str(e)}

    async def _send_live_location(self, user_id, location, context):
        """Send live location to guardians immediately"""
        try:
            print(f"🔍 DEBUG: Sending live location for user_id: {user_id}")
            user = User.query.get(user_id)
            if not user:
                print(f"❌ User not found: {user_id}")
                return {'success': False, 'error': 'User not found'}
            
            contacts = Contact.query.filter_by(user_id=user_id).all()
            print(f"🔍 DEBUG: Found {len(contacts)} contacts for user {user.name}")
            
            if not contacts:
                print(f"❌ No contacts found for user {user_id}")
                return {'success': False, 'error': 'No emergency contacts found'}
            
            if not location:
                print(f"❌ Location not available")
                return {'success': False, 'error': 'Location not available'}
            
            map_url = f"https://maps.google.com/maps?q={location.get('lat')},{location.get('lng')}"
            print(f"🗺️ Map URL: {map_url}")
            
            email_sent_count = 0
            sms_sent_count = 0
            
            for contact in contacts:
                print(f"📧 Sending to guardian: {contact.name} ({contact.email})")
                
                # Immediate location SMS
                sms_message = f"📍 LIVE LOCATION ALERT\n{user.name} shared location\nTime: {datetime.now().strftime('%H:%M')}\nMap: {map_url}\nContext: {context[:30]}"
                if sms_service.send_sms(contact.phone, sms_message):
                    sms_sent_count += 1
                    print(f"✅ SMS sent to {contact.name}")
                
                # Location email with HTML formatting
                email_subject = f"🚨 LIVE LOCATION ALERT: {user.name}"
                email_body = f"""
                <div style="background: #fee; padding: 20px; border-left: 5px solid #f00;">
                <h2 style="color: #d00;">📍 LIVE LOCATION ALERT</h2>
                <p><strong>{user.name}</strong> has shared their live location due to unusual activity detected.</p>
                <p><strong>Time:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
                <p><strong>Location:</strong> <a href="{map_url}" target="_blank" style="color: #0066cc;">🗺️ Click to view on Google Maps</a></p>
                <p><strong>GPS Coordinates:</strong> {location.get('lat')}, {location.get('lng')}</p>
                <p><strong>Context:</strong> {context}</p>
                <p style="color: #d00; font-weight: bold;">⚠️ This is an automated safety alert. Please check on {user.name} immediately.</p>
                </div>
                """
                
                if email_service.send_email(contact.email, email_subject, email_body, map_url):
                    email_sent_count += 1
                    print(f"✅ Email sent to {contact.name} at {contact.email}")
                else:
                    print(f"❌ Failed to send email to {contact.name} at {contact.email}")
            
            print(f"📊 Location sharing summary: {email_sent_count} emails, {sms_sent_count} SMS sent")
            return {
                'success': True, 
                'location_shared': True,
                'emails_sent': email_sent_count,
                'sms_sent': sms_sent_count,
                'total_contacts': len(contacts)
            }
            
        except Exception as e:
            print(f"❌ Live location error: {str(e)}")
            return {'success': False, 'error': str(e)}

    async def _start_recording(self, user_id):
        """Signal to start emergency recording"""
        return {
            'success': True,
            'action': 'recording_started',
            'message': 'Emergency recording initiated'
        }

    async def _notify_guardians_immediately(self, user_id, location, context):
        """Send immediate notification to guardians"""
        return await self._trigger_sos(user_id, location, f"IMMEDIATE ALERT: {context}")

    async def _notify_guardians_discreetly(self, user_id, location, context):
        """Send discreet notification to guardians"""
        try:
            user = User.query.get(user_id)
            contacts = Contact.query.filter_by(user_id=user_id).all()
            
            for contact in contacts:
                # Discreet message
                sms_message = f"Safety check: {user.name} may need assistance. Last location shared. Please check on them."
                sms_service.send_sms(contact.phone, sms_message)
            
            return {'success': True, 'discreet_notification_sent': True}
            
        except Exception as e:
            return {'success': False, 'error': str(e)}

    async def _immediate_location_ping(self, user_id, location):
        """Send immediate location ping for interrupted messages"""
        return await self._send_live_location(user_id, location, "Interrupted message detected - location ping")

    async def _silent_mode_sos(self, user_id, location, context):
        """Trigger SOS in silent mode (when user can't talk)"""
        return await self._trigger_sos(user_id, location, f"SILENT SOS: {context}")