import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import accuracy_score
import pickle

# Load dataset
file_path = "SQL_Dataset.csv"
df = pd.read_csv(file_path, encoding='latin1')

# Feature extraction (convert text to numerical format)
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df["Query"])
y = df["Label"]  # 0 = Safe, 1 = Malicious

# Split into training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Define classifiers to test
classifiers = {
    "RandomForest": RandomForestClassifier(n_estimators=100, random_state=42),
    "GradientBoosting": GradientBoostingClassifier(n_estimators=100, random_state=42),
    "LogisticRegression": LogisticRegression(max_iter=500, random_state=42),
    "SVC": SVC(kernel='linear', random_state=42)
}

# Train and evaluate models
best_model = None
best_accuracy = 0
best_classifier_name = ""

for name, model in classifiers.items():
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)

    print(f"{name} Accuracy: {accuracy:.4f}")

    # Select the best-performing model
    if accuracy > best_accuracy:
        best_accuracy = accuracy
        best_model = model
        best_classifier_name = name

# Save the best model and vectorizer
'''
model_path = "sql_injection_model.pkl"
with open(model_path, "wb") as model_file:
    pickle.dump(best_model, model_file)

vectorizer_path = "vectorizer.pkl"
with open(vectorizer_path, "wb") as vec_file:
    pickle.dump(vectorizer, vec_file)
'''

joblib.dump(best_model, "sql_model.pkl")
joblib.dump(vectorizer, "vectorizer.pkl")

print(f" Best Classifier: {best_classifier_name} (Accuracy: {best_accuracy:.4f})")
print(" Model and vectorizer saved successfully!")