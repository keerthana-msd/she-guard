from flask import Blueprint, request, jsonify
from backend.utils.token_auth import token_required
from backend.services.legal_support_advisor import LegalSupportAdvisor

legal_support_bp = Blueprint('legal_support', __name__)
legal_advisor = LegalSupportAdvisor()

@legal_support_bp.route('/legal-support', methods=['POST'])
@token_required
def get_legal_support(current_user):
    """Get AI-powered legal and emotional support"""
    try:
        data = request.get_json()
        query = data.get('query', '').strip()
        
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        
        # Get legal support response
        support_response = legal_advisor.get_legal_support(query)
        
        return jsonify(support_response), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@legal_support_bp.route('/legal-support/helplines', methods=['GET'])
@token_required
def get_helplines(current_user):
    """Get emergency helplines"""
    try:
        helplines = {
            '100': 'Police Emergency',
            '1091': 'Women Helpline',
            '181': 'Women Helpline (24x7)',
            '1098': 'Child Helpline',
            '1076': 'Domestic Violence Helpline',
            '7827170170': 'NCW Helpline (National Commission for Women)',
            '9152987821': 'iCall Counseling',
            '9999666555': 'Vandrevala Foundation'
        }
        
        return jsonify({'helplines': helplines}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500