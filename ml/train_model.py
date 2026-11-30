
import numpy as np
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "healthcure_model.pkl"

# ---------------------------------
# 1. Generate synthetic demo dataset
# ---------------------------------

def generate_dataset(samples=2000):

    np.random.seed(42)

    data = pd.DataFrame({
        "age": np.random.randint(18, 86, samples),
        "bmi": np.random.uniform(16, 42, samples),
        "glucose": np.random.randint(65, 221, samples),
        "blood_pressure": np.random.randint(90, 191, samples),
        "smoking": np.random.randint(0, 2, samples),
        "activity_days": np.random.randint(0, 8, samples)
    })

    # Artificial scoring rule for demonstration only
    score = (
        (data["age"] / 85) * 0.20 +
        (data["bmi"] / 42) * 0.15 +
        (data["glucose"] / 220) * 0.25 +
        (data["blood_pressure"] / 190) * 0.20 +
        data["smoking"] * 0.15 +
        ((7 - data["activity_days"]) / 7) * 0.05
    )

    # Add randomness to synthetic labels
    probability = 1 / (1 + np.exp(-10 * (score - 0.65)))

    data["risk"] = np.random.binomial(1, probability)

    return data


# ---------------------------------
# 2. Train machine learning model
# ---------------------------------

def train_model():

    print("\nGenerating synthetic healthcare dataset...")

    data = generate_dataset()

    X = data.drop("risk", axis=1)
    y = data["risk"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    print("Training Random Forest Classifier...")

    model = RandomForestClassifier(
        n_estimators=150,
        max_depth=8,
        random_state=42,
        class_weight="balanced"
    )

    model.fit(X_train, y_train)

    # ---------------------------------
    # 3. Evaluate model
    # ---------------------------------

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    print("\nMODEL EVALUATION")
    print("-------------------------")
    print(f"Accuracy: {accuracy * 100:.2f}%")

    print("\nClassification Report:")
    print(
        classification_report(
            y_test,
            predictions,
            target_names=["Low Risk", "Elevated Risk"],
            zero_division=0
        )
    )

    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, predictions))

    # ---------------------------------
    # 4. Save trained model
    # ---------------------------------

    joblib.dump(model, MODEL_PATH)

    print(f"\nModel saved successfully: {MODEL_PATH}")

    return model


# ---------------------------------
# 5. Predict risk for a new sample
# ---------------------------------

def predict_risk(model, patient):

    input_data = pd.DataFrame([patient])

    prediction = model.predict(input_data)[0]

    probabilities = model.predict_proba(input_data)[0]

    result = "Elevated Risk" if prediction == 1 else "Low Risk"

    print("\nDEMONSTRATION PREDICTION")
    print("-------------------------")
    print("Predicted Category:", result)
    print(f"Low Risk Probability: {probabilities[0] * 100:.2f}%")
    print(f"Elevated Risk Probability: {probabilities[1] * 100:.2f}%")


# ---------------------------------
# 6. Main execution
# ---------------------------------

if __name__ == "__main__":

    model = train_model()

    # Fictional patient input
    sample_patient = {
        "age": 45,
        "bmi": 27.5,
        "glucose": 130,
        "blood_pressure": 135,
        "smoking": 0,
        "activity_days": 4
    }

    predict_risk(model, sample_patient)
