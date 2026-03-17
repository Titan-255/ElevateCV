import os
import json
from flask import Flask, render_template, request, jsonify, send_file
import tempfile

app = Flask(__name__)
# Vercel has a read-only filesystem, we use /tmp for temporary storage
DATA_DIR = '/tmp/data' if os.environ.get('VERCEL') else 'data'

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

# Routes for frontend pages
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/builder')
def builder():
    return render_template('builder.html')

# API Endpoints
@app.route('/api/save_resume', methods=['POST'])
def save_resume():
    data = request.json
    # In a real app, use user ID. Here we use a static 'resume.json'
    filepath = os.path.join(DATA_DIR, 'resume.json')
    try:
        with open(filepath, 'w') as f:
            json.dump(data, f)
        return jsonify({'status': 'success', 'message': 'Resume saved successfully!'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/load_resume', methods=['GET'])
def load_resume():
    filepath = os.path.join(DATA_DIR, 'resume.json')
    if os.path.exists(filepath):
        try:
            with open(filepath, 'r') as f:
                data = json.load(f)
            return jsonify({'status': 'success', 'data': data})
        except Exception as e:
            return jsonify({'status': 'error', 'message': str(e)}), 500
    return jsonify({'status': 'success', 'data': None})

@app.route('/api/resume_score', methods=['POST'])
def resume_score():
    data = request.json
    score = 0
    # Basic scoring logic
    if data.get('personalInfo', {}).get('name') and data.get('personalInfo', {}).get('email'):
        score += 15
    if data.get('education') and len(data.get('education', [])) > 0:
        score += 15
    if data.get('skills') and len(data.get('skills', [])) > 0:
        score += 20
    if data.get('projects') and len(data.get('projects', [])) > 0:
        score += 20
    if data.get('experience') and len(data.get('experience', [])) > 0:
        score += 20
    if data.get('certifications') and len(data.get('certifications', [])) > 0:
        score += 10

    rating = "Beginner"
    if score >= 81:
        rating = "Expert"
    elif score >= 61:
        rating = "Professional"
    elif score >= 31:
        rating = "Intermediate"

    return jsonify({
        'status': 'success',
        'score': score,
        'rating': rating
    })

@app.route('/api/generate_pdf', methods=['POST'])
def generate_pdf():
    # Placeholder for PDF generation
    # Typically, you would use a library like pdfkit or reportlab here
    # For simplicity, returning a simulated response or a dummy PDF
    # We will let the frontend generate the PDF visual but we can return success here
    
    # In a fully functional environment, we could do:
    # import pdfkit
    # html_content = request.json.get('html_content')
    # pdfkit.from_string(html_content, 'resume.pdf')
    # return send_file('resume.pdf', as_attachment=True)
    
    return jsonify({'status': 'success', 'message': 'PDF generated (stub)'}), 200

@app.route('/api/export_docx', methods=['POST'])
def export_docx():
    # Placeholder for DOCX generation using python-docx
    return jsonify({'status': 'success', 'message': 'DOCX generated (stub)'}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
