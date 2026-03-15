import sys
import joblib

# Load the trained model & vectorizer
model = joblib.load("sql_model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

if len(sys.argv) < 2:
    print("Usage: python detect_sql.py '<query>'")
    sys.exit(1)

query = sys.argv[1].strip()

query_vector = vectorizer.transform([query])

prediction = int(model.predict(query_vector)[0])

print("Malicious" if prediction == 1 else "Safe")