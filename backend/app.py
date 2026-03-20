from flask import Flask, request, jsonify
from flask_cors import CORS
from model import predict_stock

app = Flask(__name__)

# ✅ Enable CORS (important for React frontend)
CORS(app)

# ✅ Health check route (optional but useful)
@app.route('/')
def home():
    return jsonify({"message": "Stock Prediction API is running 🚀"})


# ✅ Prediction API
@app.route('/predict', methods=['POST'])
def predict():
    try:
        # 🔹 Get request data
        data = request.get_json()
        
        if not data or 'company' not in data:
            return jsonify({"error": "Company symbol is required"}), 400

        company = data.get('company').upper().strip()

        # 🔹 Call model
        prediction, history, info = predict_stock(company)

        # 🔹 Return response
        return jsonify({
            "company": company,
            "prediction": float(prediction),
            "history": history,
            "info": info
        })

    except ValueError as ve:
        # 🔴 Known errors (like invalid stock)
        return jsonify({"error": str(ve)}), 400

    except Exception as e:
        # 🔴 Unexpected errors
        print("ERROR:", str(e))  # for debugging in terminal
        return jsonify({"error": "Internal server error"}), 500


# ✅ Run server
if __name__ == '__main__':
    app.run(debug=True)