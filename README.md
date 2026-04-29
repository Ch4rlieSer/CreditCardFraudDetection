# AI Credit Card Fraud Detection System

🛡️ A machine learning-powered web application for real-time credit card transaction fraud detection.

## 🚀 Features

- **Real-time Fraud Analysis**: AI-powered detection using machine learning algorithms
- **User Authentication**: Secure login and registration system with email validation
- **Account Management**: Update passwords and securely delete accounts directly from the dashboard
- **Admin Control Panel**: Exclusive admin dashboard to manage users and resolve support tickets
- **Integrated Support System**: Users can submit help reports and bug issues easily
- **One-Click Sample Testing**: Pre-loaded safe and fraudulent transactions for quick model evaluation
- **Interactive Web Interface**: Clean, modern UI with rich visual feedback (siren alerts, safe particle animations)
- **Transaction Pattern Analysis**: Analyzes multiple transaction parameters (time, amount, PCA variables)
- **Confidence Scoring**: Provides fraud probability and risk assessment
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Technologies Used

- **Backend**: Python Flask
- **Machine Learning**: Scikit-learn, Joblib
- **Frontend**: HTML5, CSS3, JavaScript
- **Styling**: Custom CSS with animations
- **Data Processing**: NumPy, Pandas

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Virtual environment (recommended)

## 🔧 Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd CreditCardFraudDetection
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install flask scikit-learn numpy joblib python-dotenv email-validator
   ```

4. **Environment Variables Configuration**:
   Create a `.env` file in the project root to configure the session security:
   ```env
   SECRET_KEY=your_secure_secret_key
   ```

5. **Ensure model file is present**:
   - The `CreditCardFraudDetection.joblib` file should be in the project root directory

## 🚀 Usage

1. **Start the application**:
   ```bash
   python app.py
   ```

2. **Open your browser** and navigate to:
   ```
   http://127.0.0.1:5000
   ```

3. **Register/Login**:
   - Create a new account or login with existing credentials
   - Access the fraud detection dashboard

   **Admin Access**:
   - Log in with the username `admin` (default password is `112233445566` if auto-generated) to see the "Admin Panel" button.
   - View and resolve user reports, and manage registered users.

4. **Analyze Transactions**:
   - Enter transaction details (time, amount, pattern scores)
   - Alternatively, click **"Test with Sample Transactions"** to load pre-configured safe or fraudulent data.
   - Click "Analyze Transaction" to get a fraud assessment.
   - View visual results with confidence scores and risk status.

5. **Account & Support**:
   - Access **Account Info** to view your details, change your password, or delete your account.
   - Use the **❓ Help** button to submit issues or feedback to the admin.

## 📁 Project Structure

```
CreditCardFraudDetection/
├── app.py                    # Main Flask application
├── CreditCardFraudDetection.joblib  # Trained ML model
├── creditcard.csv           # Dataset (if available)
├── users.json               # Local User Database
├── reports.json             # Local Reports Database
├── templates/
│   ├── index.html           # Main dashboard
│   ├── admin.html           # Admin help dashboard
│   ├── login.html           # Login page
│   └── register.html        # Registration page
├── static/
│   ├── style.css            # Main stylesheet
│   ├── script.js            # Frontend JavaScript for dashboard
│   └── auth.js              # Authentication and anti-autofill logic
└── README.md               # Project documentation
```

## 🔍 How It Works

1. **Data Input**: Users enter transaction parameters including:
   - Transaction time (0-86400 seconds)
   - Transaction amount
   - PCA composite score (transaction pattern analysis)

2. **AI Analysis**: The trained machine learning model processes the input and provides:
   - Fraud probability score
   - Binary classification (Fraud/Safe)
   - Confidence level

3. **Results Display**: Visual feedback with color-coded results and detailed analysis

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This is a demonstration project for educational purposes. In production environments, additional security measures, data validation, and professional auditing would be required.

## 📞 Support

For questions or issues, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for financial security and fraud prevention**</content>
<parameter name="filePath">c:\Users\HP\Documents\VS Code\CreditCardFraudDetection\README.md