from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from werkzeug.security import generate_password_hash, check_password_hash
import numpy as np
import joblib
import re
import json
import os
import threading
import datetime
from dotenv import load_dotenv
from email_validator import validate_email, EmailNotValidError
load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

# File-based user storage
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
USERS_FILE = os.path.join(BASE_DIR, 'users.json')
MODEL_FILE = os.path.join(BASE_DIR, 'CreditCardFraudDetection.joblib')
REPORTS_FILE = os.path.join(BASE_DIR, 'reports.json')

users_lock = threading.RLock()
reports_lock = threading.RLock()

def load_users():
    """Load users from JSON file"""
    if os.path.exists(USERS_FILE):
        try:
            with users_lock:
                with open(USERS_FILE, 'r') as f:
                    return json.load(f)
        except Exception as e:
            print(f"Error loading users: {e}")
            return {}
    return {}

def save_users(users_data):
    """Save users to JSON file"""
    with users_lock:
        with open(USERS_FILE, 'w') as f:
            json.dump(users_data, f, indent=4)

def load_reports():
    """Load reports from JSON file"""
    if os.path.exists(REPORTS_FILE):
        try:
            with reports_lock:
                with open(REPORTS_FILE, 'r') as f:
                    return json.load(f)
        except Exception as e:
            print(f"Error loading reports: {e}")
            return []
    return []

def save_reports(reports_data):
    """Save reports to JSON file"""
    with reports_lock:
        with open(REPORTS_FILE, 'w') as f:
            json.dump(reports_data, f, indent=4)

# Load existing users from file
users = load_users()

# Ensure admin user exists
if 'admin' not in users:
    users['admin'] = {
        'full_name': 'Admin',
        'email': 'charlieser00@gmail.com',
        'password': generate_password_hash('112233445566')
    }
    save_users(users)

model = joblib.load(MODEL_FILE)

@app.route('/')
def home():
    if 'logged_in' not in session:
        return redirect(url_for('login'))
    username = session.get('username', 'User')
    email = session.get('email', '')
    full_name = ''
    if username in users:
        full_name = users[username].get('full_name', 'Not provided')
    password = '••••••••'  # Don't display actual password for security
    return render_template("index.html", username=username, email=email, full_name=full_name, password=password)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')

        # Check against registered users
        if username in users and check_password_hash(users[username]['password'], password):
            session['logged_in'] = True
            session['username'] = username
            session['email'] = users[username]['email']
            return redirect(url_for('home'))
        else:
            return render_template('login.html', error='Invalid username or password')

    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        full_name = request.form.get('full_name')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')

        # Validation
        if not username or not email or not password or not full_name:
            return render_template('register.html', error='All fields are required')

        if not re.match(r'^[a-z0-9]+$', username):
            return render_template('register.html', error='Username can only contain lowercase letters and numbers')

        if password != confirm_password:
            return render_template('register.html', error='Passwords do not match')

        if len(password) < 6:
            return render_template('register.html', error='Password must be at least 6 characters long')

        try:
            valid_email_obj = validate_email(email, check_deliverability=True)
            email = valid_email_obj.normalized
        except EmailNotValidError as e:
            return render_template('register.html', error=str(e))

        with users_lock:
            if username in users:
                return render_template('register.html', error='Username already exists')

            # Check if email is already registered
            for user_data in users.values():
                if user_data['email'] == email:
                    return render_template('register.html', error='Email already registered')

            # Register the user with hashed password
            users[username] = {
                'full_name': full_name,
                'email': email,
                'password': generate_password_hash(password)
            }

            # Save users to file
            save_users(users)

        return render_template('register.html', success='Registration successful! You can now login.')

    return render_template('register.html')

@app.route('/get-samples', methods=['GET'])
def get_samples():
    """Return sample transactions for testing"""
    samples = {
        'safe': {
            'time': 10000,
            'amount': 50.0,
            'v_values': [
                -0.5, 0.3, 0.2, 0.1, -0.2, 0.4, 0.1, 0.0, 0.3, -0.1,
                0.2, -0.3, 0.1, 0.0, 0.4, -0.2, 0.1, 0.0, 0.2, 0.3,
                -0.1, 0.1, 0.0, 0.2, -0.2, 0.1, 0.0, 0.3
            ]
        },
        'fraud': {
            'time': 406,
            'amount': 0.0,
            'v_values': [
                -2.312, 1.952, -1.610, 3.998, -0.522, -1.427, -2.537, 1.392, -2.770, -2.772,
                3.202, -2.900, -0.595, -4.289, 0.390, -1.141, -2.830, -0.017, 0.417, 0.127,
                0.517, -0.035, -0.465, 0.320, 0.045, 0.178, 0.262, -0.143
            ]
        }
    }
    return jsonify(samples)

@app.route('/delete-account', methods=['POST'])
def delete_account():
    if 'logged_in' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        data = request.json
        password = data.get('password') if data else None
        
        username = session.get('username')
        
        # Prevent admin from deleting their own account to avoid locking the system
        if username == 'admin':
            return jsonify({'error': 'Admin account cannot be deleted via this method'}), 403

        with users_lock:
            # Remove user from users dictionary
            if username in users:
                # Verify password before deletion
                if not password or not check_password_hash(users[username]['password'], password):
                    return jsonify({'error': 'Incorrect password'}), 401
                    
                del users[username]
                save_users(users)
        
        # Clear session
        session.pop('logged_in', None)
        session.pop('username', None)
        session.pop('email', None)
        
        return jsonify({'success': True, 'message': 'Account deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/change-password', methods=['POST'])
def change_password():
    if 'logged_in' not in session:
        return jsonify({'error': 'Not authenticated'}), 401
    
    try:
        data = request.json
        old_password = data.get('oldPassword')
        new_password = data.get('newPassword')
        
        username = session.get('username')
        
        if not old_password or not new_password:
            return jsonify({'error': 'Both current and new passwords are required'}), 400
            
        if len(new_password) < 6:
            return jsonify({'error': 'New password must be at least 6 characters long'}), 400
            
        with users_lock:
            if username in users:
                if not check_password_hash(users[username]['password'], old_password):
                    return jsonify({'error': 'Incorrect current password'}), 401
                    
                users[username]['password'] = generate_password_hash(new_password)
                save_users(users)
                return jsonify({'success': True, 'message': 'Password updated successfully!'})
        
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/logout')
def logout():
    session.pop('logged_in', None)
    session.pop('username', None)
    return redirect(url_for('login'))

@app.route('/report-issue', methods=['POST'])
def report_issue():
    try:
        data = request.json
        subject = data.get('subject')
        description = data.get('description')
        
        if not subject or not description:
            return jsonify({'error': 'Subject and description are required'}), 400
            
        username = session.get('username', 'Unauthenticated User')
        user_email = session.get('email', 'No email provided')
        
        reports = load_reports()
        new_report = {
            'id': len(reports) + 1,
            'username': username,
            'email': user_email,
            'subject': subject,
            'description': description,
            'timestamp': datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'status': 'unsolved'
        }
        
        reports.append(new_report)
        save_reports(reports)
        
        return jsonify({'success': True, 'message': 'Issue reported successfully'})
    except Exception as e:
        return jsonify({'error': f'Failed to save report: {str(e)}'}), 500

@app.route('/admin')
def admin():
    if 'logged_in' not in session:
        return redirect(url_for('login'))
        
    # Restrict access to the 'admin' user
    if session.get('username') != 'admin':
        return "Access Denied", 403
        
    reports = load_reports()
    # Show newest reports first
    reports.reverse()
    
    unsolved_reports = []
    solved_reports = []
    for r in reports:
        if r.get('status', 'unsolved') == 'unsolved':
            unsolved_reports.append(r)
        else:
            solved_reports.append(r)

    all_users = users
    # Prepare user list for template, excluding passwords
    user_list = [
        {
            'username': username,
            'full_name': data.get('full_name', 'N/A'),
            'email': data.get('email', 'N/A')
        }
        for username, data in all_users.items()
    ]
    return render_template('admin.html', unsolved_reports=unsolved_reports, solved_reports=solved_reports, users=user_list)

@app.route('/admin/mark_solved/<int:report_id>', methods=['POST'])
def mark_solved(report_id):
    if session.get('username') != 'admin':
        return jsonify({'error': 'Access Denied'}), 403
        
    reports = load_reports()
    for r in reports:
        if r.get('id') == report_id:
            r['status'] = 'solved'
            break
    save_reports(reports)
    return jsonify({'success': True})

@app.route('/admin/delete_report/<int:report_id>', methods=['POST'])
def delete_report(report_id):
    if session.get('username') != 'admin':
        return jsonify({'error': 'Access Denied'}), 403
        
    reports = load_reports()
    reports = [r for r in reports if r.get('id') != report_id]
    save_reports(reports)
    return jsonify({'success': True})

@app.route('/admin/delete_user/<username>', methods=['POST'])
def admin_delete_user(username):
    if session.get('username') != 'admin':
        return jsonify({'error': 'Access Denied'}), 403
        
    if username == 'admin':
        return jsonify({'error': 'Cannot delete admin user'}), 400
        
    users_data = load_users()
    if username in users_data:
        del users_data[username]
        save_users(users_data)
        return jsonify({'success': True})
        
    return jsonify({'error': 'User not found'}), 404

@app.route('/predict', methods=['POST'])
def predict():
    if 'logged_in' not in session:
        return jsonify({'error': 'Not authenticated'}), 401

    try:
        data = request.json

        # Validate input data
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        values = []
        time = float(data.get('time', 0))
        amount = float(data.get('amount', 0))

        # Check if V1-V28 values are provided directly
        v_provided = False
        for i in range(1, 29):
            if f'v{i}' in data:
                v_provided = True
                break

        values.append(time)

        if v_provided:
            # Use provided V1-V28 values
            for i in range(1, 29):
                values.append(float(data.get(f'v{i}', 0)))
        else:
            # Generate V1-V28 from composite score
            composite_score = float(data.get('pcaComposite', 0))
            for i in range(1, 29):
                if composite_score < -5:
                    value = composite_score * 0.8 + (i % 10) * 0.5
                elif composite_score < 0:
                    value = composite_score * 0.5 + (i % 7) * 0.2
                else:
                    value = composite_score * 0.3 + (i % 5) * 0.1
                values.append(value)

        values.append(amount)

        final = np.array([values])
        
        # Get probability of fraud (class 1)
        probabilities = model.predict_proba(final)[0]
        fraud_probability = float(probabilities[1])
        
        # Configurable decision threshold (default is often 0.5, but in fraud 
        # detection you might lower this to 0.3 or 0.4 to catch more fraud at 
        # the cost of more false positives - increasing Recall)
        FRAUD_THRESHOLD = 0.5
        is_fraud = fraud_probability >= FRAUD_THRESHOLD
        
        # Determine the display confidence (how confident are we in the *predicted* class)
        display_confidence = fraud_probability if is_fraud else float(probabilities[0])

        return jsonify({
            'prediction': 1 if is_fraud else 0,
            'confidence': display_confidence,
            'fraud_probability': fraud_probability,
            'status': 'Fraud Detected' if is_fraud else 'Safe Transaction'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == "__main__":
    app.run(debug=True)