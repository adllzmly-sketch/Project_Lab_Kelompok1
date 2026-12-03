
from app.detection.ml_model import predict_anomaly


test_transactions = [
    {
        "transaction_type": "expense",
        "amount": 73500
    },
    {
        "transaction_type": "expense",
        "amount": 300000
    },
    {
        "transaction_type": "expense",
        "amount": 4500000
    },
    {
        "transaction_type": "expense",
        "amount": 500
    }
]


for index, transaction in enumerate(test_transactions, start=1):

    result = predict_anomaly(transaction)

    print(f"\n========== TEST {index} ==========")

    print("Nominal:", transaction["amount"])
    print("Transaction Type:", transaction["transaction_type"])
    print("Available:", result["available"])
    print("Prediction:", result["prediction"])
    print("Is Anomaly:", result["is_anomaly"])
    print("Decision Score:", result["decision_score"])
    print("Message:", result["message"])
