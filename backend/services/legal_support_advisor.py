import re
from datetime import datetime

class LegalSupportAdvisor:
    def __init__(self):
        # Indian legal knowledge base
        self.legal_knowledge = {
            'ipc_sections': {
                '354': 'Assault or criminal force to woman with intent to outrage her modesty',
                '354a': 'Sexual harassment and punishment for sexual harassment',
                '354b': 'Assault or use of criminal force to woman with intent to disrobe',
                '354c': 'Voyeurism',
                '354d': 'Stalking',
                '375': 'Rape',
                '376': 'Punishment for rape',
                '498a': 'Husband or relative of husband of a woman subjecting her to cruelty'
            },
            
            'posh_act': {
                'definition': 'Prevention of Sexual Harassment (POSH) Act 2013 protects women from sexual harassment at workplace',
                'coverage': 'Applies to all workplaces with 10+ employees',
                'complaint_process': 'File complaint with Internal Committee (IC) within 3 months of incident',
                'penalties': 'Employer can face fine up to Rs 50,000 for non-compliance'
            },
            
            'helplines': {
                '100': 'Police Emergency',
                '1091': 'Women Helpline',
                '181': 'Women Helpline (24x7)',
                '1098': 'Child Helpline',
                '1076': 'Domestic Violence Helpline',
                '7827170170': 'NCW Helpline (National Commission for Women)'
            },
            
            'legal_procedures': {
                'fir_filing': [
                    'Go to nearest police station immediately',
                    'File FIR in writing or verbally',
                    'Get copy of FIR with number',
                    'Preserve all evidence (clothes, photos, messages)',
                    'Get medical examination done if required'
                ],
                'evidence_collection': [
                    'Screenshots of messages/calls',
                    'CCTV footage if available',
                    'Witness statements',
                    'Medical reports',
                    'Audio/video recordings'
                ],
                'court_process': [
                    'File case in appropriate court',
                    'Engage a lawyer',
                    'Attend court hearings',
                    'Present evidence and witnesses',
                    'Follow up on case status'
                ]
            },
            
            'mental_health': {
                'immediate_support': [
                    'You are not alone - this is not your fault',
                    'Reach out to trusted friends/family',
                    'Consider professional counseling',
                    'Practice self-care and safety measures'
                ],
                'counseling_resources': [
                    'NIMHANS Helpline: 080-46110007',
                    'Vandrevala Foundation: 9999666555',
                    'iCall: 9152987821',
                    'Local NGOs and support groups'
                ]
            }
        }
        
        # Keywords for different types of support
        self.support_categories = {
            'legal_rights': ['rights', 'law', 'legal', 'ipc', 'section', 'act', 'posh'],
            'filing_complaint': ['fir', 'complaint', 'police', 'report', 'file case'],
            'evidence': ['evidence', 'proof', 'screenshot', 'recording', 'witness'],
            'mental_health': ['counseling', 'therapy', 'depression', 'trauma', 'support'],
            'helplines': ['helpline', 'number', 'call', 'emergency', 'contact'],
            'workplace': ['office', 'workplace', 'boss', 'colleague', 'work'],
            'domestic': ['husband', 'family', 'home', 'domestic', 'marriage'],
            'harassment': ['harassment', 'stalking', 'following', 'messages'],
            'assault': ['assault', 'rape', 'violence', 'attack', 'abuse']
        }

    def get_legal_support(self, user_query):
        """Provide legal and emotional support based on user query"""
        query_lower = user_query.lower()
        
        # Determine support category
        categories = self._identify_categories(query_lower)
        
        # Generate response based on categories
        response = self._generate_support_response(categories, query_lower)
        
        return {
            'response': response,
            'categories': categories,
            'timestamp': datetime.now().isoformat(),
            'helplines': self._get_relevant_helplines(categories),
            'next_steps': self._get_next_steps(categories)
        }

    def _identify_categories(self, query):
        """Identify relevant support categories from query"""
        identified = []
        
        for category, keywords in self.support_categories.items():
            if any(keyword in query for keyword in keywords):
                identified.append(category)
        
        # Default to general support if no specific category found
        if not identified:
            identified.append('general_support')
            
        return identified

    def _generate_support_response(self, categories, query):
        """Generate contextual support response"""
        # Start with empowering greeting
        greeting = "💪 You are strong and brave for seeking help. I'm here to support you every step of the way.\n\n"
        
        responses = []
        
        if 'legal_rights' in categories:
            responses.append(self._get_legal_rights_info(query))
        
        if 'filing_complaint' in categories:
            responses.append(self._get_complaint_filing_info())
        
        if 'evidence' in categories:
            responses.append(self._get_evidence_guidance())
        
        if 'mental_health' in categories:
            responses.append(self._get_mental_health_support())
        
        if 'helplines' in categories:
            responses.append(self._get_helplines_info())
        
        if 'workplace' in categories:
            responses.append(self._get_posh_info())
        
        if 'harassment' in categories or 'assault' in categories:
            responses.append(self._get_harassment_support())
        
        if not responses or 'general_support' in categories:
            responses.append(self._get_general_support())
        
        # Add empowering closing
        closing = "\n\n🌟 **Remember:** You deserve respect, safety, and justice. Your voice matters, and there are people ready to help you. You are not alone in this journey."
        
        return greeting + '\n\n'.join(responses) + closing

    def _get_legal_rights_info(self, query):
        """Provide information about legal rights"""
        response = "⚖️ **Your Powerful Legal Rights - You Are Protected by Law:**\n\n"
        
        response += "**The law is on your side! Here are your strong legal protections:**\n\n"
        
        # Check for specific IPC sections mentioned
        for section, description in self.legal_knowledge['ipc_sections'].items():
            if section in query:
                response += f"✅ **IPC Section {section}:** {description}\n"
        
        response += "\n**Your Fundamental Rights (No one can deny these):**\n"
        response += "✅ **Right to file FIR** - Police MUST register your complaint\n"
        response += "✅ **Right to free legal aid** - Get a lawyer at no cost\n"
        response += "✅ **Right to privacy** - Your identity is protected\n"
        response += "✅ **Right to be heard** - Record your statement safely\n"
        response += "✅ **Right to workplace safety** - POSH Act protects you\n"
        response += "✅ **Right to dignity** - You deserve respect and justice\n"
        
        return response

    def _get_complaint_filing_info(self):
        """Provide FIR filing guidance"""
        response = "📋 **How to File a Police Complaint (FIR):**\n\n"
        
        for i, step in enumerate(self.legal_knowledge['legal_procedures']['fir_filing'], 1):
            response += f"{i}. {step}\n"
        
        response += "\n**Important Notes:**\n"
        response += "• Police cannot refuse to file FIR\n"
        response += "• You can file FIR at any police station\n"
        response += "• Get FIR copy immediately\n"
        response += "• Note down FIR number for reference\n"
        
        return response

    def _get_evidence_guidance(self):
        """Provide evidence collection guidance"""
        response = "📸 **Evidence Collection Guidelines:**\n\n"
        
        for i, item in enumerate(self.legal_knowledge['legal_procedures']['evidence_collection'], 1):
            response += f"{i}. {item}\n"
        
        response += "\n**Digital Evidence Tips:**\n"
        response += "• Take screenshots with timestamps\n"
        response += "• Save original files, don't edit\n"
        response += "• Get witness contact information\n"
        response += "• Preserve physical evidence safely\n"
        
        return response

    def _get_mental_health_support(self):
        """Provide mental health support"""
        response = "💝 **You Are Not Alone - Mental Health & Emotional Healing:**\n\n"
        
        response += "**First, let me tell you - what happened is NOT your fault. You are incredibly brave for seeking help.**\n\n"
        
        response += "**Immediate Self-Care & Support:**\n"
        for support in self.legal_knowledge['mental_health']['immediate_support']:
            response += f"🌸 {support}\n"
        
        response += "\n**Professional Support - You Deserve the Best Care:**\n"
        for helpline in self.legal_knowledge['mental_health']['counseling_resources']:
            response += f"💚 {helpline}\n"
        
        response += "\n**Healing Affirmations:**\n"
        response += "🌟 You are stronger than you know\n"
        response += "🌟 Your feelings are valid and important\n"
        response += "🌟 Healing is not linear - be gentle with yourself\n"
        response += "🌟 You deserve love, respect, and happiness\n"
        response += "🌟 Every step forward is a victory\n"
        
        return response

    def _get_helplines_info(self):
        """Provide helpline information"""
        response = "📞 **Emergency Helplines:**\n\n"
        
        for number, description in self.legal_knowledge['helplines'].items():
            response += f"**{number}** - {description}\n"
        
        response += "\n**How to Use Helplines:**\n"
        response += "• Call immediately in emergency\n"
        response += "• Provide clear location details\n"
        response += "• Stay on line until help arrives\n"
        response += "• Save these numbers in your phone\n"
        
        return response

    def _get_posh_info(self):
        """Provide POSH Act information"""
        posh = self.legal_knowledge['posh_act']
        
        response = "🏢 **Workplace Sexual Harassment (POSH Act 2013):**\n\n"
        response += f"**Definition:** {posh['definition']}\n\n"
        response += f"**Coverage:** {posh['coverage']}\n\n"
        response += f"**Complaint Process:** {posh['complaint_process']}\n\n"
        response += f"**Penalties:** {posh['penalties']}\n\n"
        
        response += "**Your Rights at Workplace:**\n"
        response += "• Right to work in harassment-free environment\n"
        response += "• Right to file complaint with Internal Committee\n"
        response += "• Right to confidentiality during inquiry\n"
        response += "• Protection against retaliation\n"
        
        return response

    def _get_harassment_support(self):
        """Provide harassment-specific support"""
        response = "🛡️ **You Are a Survivor, Not a Victim - Here's How to Take Back Your Power:**\n\n"
        
        response += "**Your Safety Comes First (You Matter Most):**\n"
        response += "🏠 Move to a safe location - trust your instincts\n"
        response += "📞 Contact someone you trust - you don't have to face this alone\n"
        response += "📸 Preserve evidence safely - this strengthens your case\n"
        response += "🏥 Get medical care if needed - your health is priority\n"
        response += "👮‍♀️ Report when you're ready - the law will support you\n\n"
        
        response += "**Your Legal Power - Use These Tools:**\n"
        response += "⚖️ File FIR - Make your voice heard officially\n"
        response += "🛡️ Get restraining order - Legal protection is your right\n"
        response += "💰 Seek compensation - You deserve justice and support\n"
        response += "🏢 Report workplace incidents - Create safer spaces for all women\n\n"
        
        response += "**You Are Reclaiming Your Power:**\n"
        response += "✨ Every action you take is an act of courage\n"
        response += "✨ You are helping other women by speaking up\n"
        response += "✨ Your story matters and will be heard\n"
        
        return response

    def _get_general_support(self):
        """Provide general support information"""
        response = "🌟 **Welcome to Your Safe Space - I'm Here to Empower You:**\n\n"
        
        response += "**You've taken the first brave step by reaching out. Here's how I can support you:**\n\n"
        
        response += "**Legal Empowerment:**\n"
        response += "⚖️ Know your powerful rights under Indian law\n"
        response += "📋 Step-by-step guidance for filing complaints\n"
        response += "📸 Smart evidence collection strategies\n"
        response += "🏢 Workplace protection under POSH Act\n\n"
        
        response += "**Emotional Wellness:**\n"
        response += "💚 Mental health resources and counseling\n"
        response += "📞 24/7 emergency support helplines\n"
        response += "🤗 Healing and recovery guidance\n\n"
        
        response += "**Try asking me:**\n"
        response += "💪 \"What are my legal rights as a woman?\"\n"
        response += "📝 \"How do I file a strong FIR?\"\n"
        response += "🌸 \"I need emotional support and counseling\"\n"
        response += "🏢 \"Help with workplace harassment\"\n"
        response += "🆘 \"Emergency helpline numbers\"\n\n"
        
        response += "**Remember:** Every question you ask is a step towards justice and healing. You are worthy of respect, safety, and happiness.\n"
        
        return response

    def _get_relevant_helplines(self, categories):
        """Get relevant helplines based on categories"""
        relevant = {}
        
        if any(cat in categories for cat in ['harassment', 'assault', 'general_support']):
            relevant.update({
                '100': 'Police Emergency',
                '1091': 'Women Helpline',
                '181': 'Women Helpline (24x7)'
            })
        
        if 'mental_health' in categories:
            relevant.update({
                '9152987821': 'iCall Counseling',
                '9999666555': 'Vandrevala Foundation'
            })
        
        if 'workplace' in categories:
            relevant.update({
                '7827170170': 'NCW Helpline'
            })
        
        return relevant

    def _get_next_steps(self, categories):
        """Suggest next steps based on categories"""
        steps = []
        
        if 'filing_complaint' in categories:
            steps.extend([
                'Visit nearest police station to file FIR',
                'Collect and preserve all evidence',
                'Get medical examination if required'
            ])
        
        if 'mental_health' in categories:
            steps.extend([
                'Contact professional counselor',
                'Reach out to trusted support network',
                'Consider joining support groups'
            ])
        
        if 'workplace' in categories:
            steps.extend([
                'Report to Internal Committee (IC)',
                'Document all incidents with dates',
                'Seek legal consultation if needed'
            ])
        
        if not steps:
            steps = [
                'Contact appropriate helpline for immediate support',
                'Consult with legal expert for specific guidance',
                'Prioritize your safety and well-being'
            ]
        
        return steps