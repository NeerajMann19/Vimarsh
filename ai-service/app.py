from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import LabelEncoder

app = Flask(__name__)
CORS(app)

# ─── 1. PREDICT FINAL GRADE ───────────────────────────────────────────────────
@app.route('/predict-grade', methods=['POST'])
def predict_grade():
    try:
        data = request.json
        marks = data.get('marks', [])

        if len(marks) < 2:
            return jsonify({
                'predicted_grade': 'N/A',
                'message': 'Need at least 2 marks to predict'
            })

        # Use exam index as X, percentage as Y
        X = np.array(range(len(marks))).reshape(-1, 1)
        y = np.array([m['percentage'] for m in marks])

        model = LinearRegression()
        model.fit(X, y)

        # Predict next exam
        next_exam = np.array([[len(marks)]])
        predicted_percentage = model.predict(next_exam)[0]
        predicted_percentage = max(0, min(100, predicted_percentage))

        # Convert to grade
        if predicted_percentage >= 90:
            grade = 'A+'
        elif predicted_percentage >= 80:
            grade = 'A'
        elif predicted_percentage >= 70:
            grade = 'B'
        elif predicted_percentage >= 60:
            grade = 'C'
        elif predicted_percentage >= 50:
            grade = 'D'
        else:
            grade = 'F'

        return jsonify({
            'predicted_percentage': round(predicted_percentage, 2),
            'predicted_grade': grade,
            'trend': 'improving' if model.coef_[0] > 0 else 'declining'
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── 2. PREDICT ATTENDANCE ────────────────────────────────────────────────────
@app.route('/predict-attendance', methods=['POST'])
def predict_attendance():
    try:
        data = request.json
        attended = data.get('attendedClasses', 0)
        total = data.get('totalClasses', 0)
        remaining = data.get('remainingClasses', 20)

        if total == 0:
            return jsonify({
                'predicted_percentage': 0,
                'message': 'No classes data available'
            })

        current_rate = attended / total

        predicted_attended = attended + (current_rate * remaining)
        predicted_total = total + remaining
        predicted_percentage = (predicted_attended / predicted_total) * 100

        if predicted_percentage >= 75:
            status = 'Safe'
            message = 'You are on track to maintain good attendance!'
        elif predicted_percentage >= 65:
            status = 'Warning'
            message = f'Attend at least {remaining} more classes to stay safe!'
        else:
            status = 'Critical'
            message = 'Attendance is critically low. Attend all remaining classes!'

        return jsonify({
            'predicted_percentage': round(predicted_percentage, 2),
            'status': status,
            'message': message
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── 3. DETECT AT-RISK STUDENTS ───────────────────────────────────────────────
@app.route('/detect-atrisk', methods=['POST'])
def detect_atrisk():
    try:
        data = request.json
        cgpa = data.get('cgpa', 0)
        attendance = data.get('attendancePercentage', 0)
        missed_assignments = data.get('missedAssignments', 0)

        risk_score = 0

        if cgpa < 5.0:
            risk_score += 40
        elif cgpa < 6.5:
            risk_score += 20

        if attendance < 60:
            risk_score += 40
        elif attendance < 75:
            risk_score += 20

        if missed_assignments > 3:
            risk_score += 20
        elif missed_assignments > 1:
            risk_score += 10

        if risk_score >= 60:
            risk_level = 'Critical'
        elif risk_score >= 30:
            risk_level = 'At Risk'
        else:
            risk_level = 'Good Standing'

        return jsonify({
            'risk_score': risk_score,
            'risk_level': risk_level,
            'factors': {
                'cgpa_risk': cgpa < 6.5,
                'attendance_risk': attendance < 75,
                'assignment_risk': missed_assignments > 1
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── 4. CLUSTER STUDENTS ──────────────────────────────────────────────────────
@app.route('/cluster-students', methods=['POST'])
def cluster_students():
    try:
        data = request.json
        students = data.get('students', [])

        if len(students) < 2:
            return jsonify({
                'clusters': [],
                'message': 'Need at least 2 students to cluster'
            })

        results = []
        for student in students:
            cgpa = student.get('cgpa', 0)
            attendance = student.get('attendancePercentage', 0)
            score = (cgpa * 10 + attendance) / 2

            if score >= 70:
                cluster = 'High Performer'
            elif score >= 50:
                cluster = 'Average Performer'
            else:
                cluster = 'Needs Support'

            results.append({
                'name': student.get('name', 'Unknown'),
                'cluster': cluster,
                'score': round(score, 2)
            })

        return jsonify({'clusters': results})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── 5. GENERATE SUGGESTIONS ──────────────────────────────────────────────────
@app.route('/generate-suggestion', methods=['POST'])
def generate_suggestion():
    try:
        data = request.json
        cgpa = data.get('cgpa', 0)
        attendance = data.get('attendancePercentage', 0)
        trend = data.get('trend', 'stable')

        suggestions = []

        if attendance < 75:
            suggestions.append(
                f"⚠️ Your attendance is {attendance}%. "
                f"Attend at least {max(0, int(75 - attendance))}% more classes "
                f"to meet the minimum requirement."
            )

        if cgpa < 5.0:
            suggestions.append(
                "📚 Your CGPA is critically low. Consider getting a tutor, "
                "forming study groups, and consulting your teachers immediately."
            )
        elif cgpa < 6.5:
            suggestions.append(
                "📖 Your CGPA needs improvement. Focus on understanding core "
                "concepts and practice past exam papers regularly."
            )
        elif cgpa >= 8.5:
            suggestions.append(
                "🌟 Outstanding performance! Consider applying for scholarships, "
                "research opportunities, or academic competitions."
            )
        else:
            suggestions.append(
                "👍 You're doing well! Stay consistent and aim for improvement "
                "in your weaker subjects."
            )

        if trend == 'declining':
            suggestions.append(
                "📉 Your performance trend is declining. Identify what changed "
                "recently and seek help early before it gets worse."
            )
        elif trend == 'improving':
            suggestions.append(
                "📈 Great news! Your performance is improving. "
                "Keep up the momentum!"
            )

        return jsonify({'suggestions': suggestions})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─── RUN SERVER ───────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app.run(port=5001, debug=True)
    print("✅ AI Service running on port 5001")