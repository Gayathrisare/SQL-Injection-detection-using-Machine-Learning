from flask import Flask, request, jsonify
import joblib
import json
import datetime
from flask_cors import CORS
from flask import render_template

app = Flask(__name__)
CORS(app)
@app.route("/")
def home():
    return render_template("index.html")

# Load trained model & vectorizer
model = joblib.load("sql_model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

BLOCKED_IP_FILE = "blocked_ips.json"
SAFE_INPUT_FILE = "safeinput.json"


def load_blocked_ips():
    try:
        with open(BLOCKED_IP_FILE, "r") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def save_blocked_ips(blocked_ips):
    with open(BLOCKED_IP_FILE, "w") as file:
        json.dump(blocked_ips, file, indent=4)


def load_safe_inputs():
    try:
        with open(SAFE_INPUT_FILE, "r") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def save_safe_inputs(safe_inputs):
    with open(SAFE_INPUT_FILE, "w") as file:
        json.dump(safe_inputs, file, indent=4)


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        input_text = data.get("text", "").strip()

        if not input_text:
            return jsonify({"error": "No input provided"}), 400

        input_vector = vectorizer.transform([input_text])
        prediction = int(model.predict(input_vector)[0])

        user_ip = request.headers.get("XForwardedFor", request.remote_addr)

        if prediction == 1:
            blocked_ips = load_blocked_ips()
            blocked_ips.append({
                "ip": user_ip,
                "input": input_text,
                "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "blocked": True
            })
            save_blocked_ips(blocked_ips)

            return jsonify({"prediction": "Malicious", "blocked": True})

        safe_inputs = load_safe_inputs()
        safe_inputs.append({
            "input": input_text,
            "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        })

        save_safe_inputs(safe_inputs)

        return jsonify({"prediction": "Safe", "blocked": False})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/blocked-ips", methods=["GET"])
def get_blocked_ips():
    return jsonify(load_blocked_ips())


@app.route("/safe-inputs", methods=["GET"])
def get_safe_inputs():
    return jsonify(load_safe_inputs())


@app.route("/unblock", methods=["POST"])
def unblock_ip():
    try:
        data = request.json
        ip_to_unblock = data.get("ip")

        blocked_ips = load_blocked_ips()
        blocked_ips = [ip for ip in blocked_ips if ip["ip"] != ip_to_unblock]

        save_blocked_ips(blocked_ips)

        return jsonify({"message": f"IP {ip_to_unblock} unblocked successfully!"})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
