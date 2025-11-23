# recommender.py
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load user dataset 
# Example: xlsx must contain columns: User Id, Name, Email, Status
data = pd.read_excel("SubscriptionUseCase.xlsx")

# Dummy subscription plans
plans = {
    "basic": "cheap, limited, short term, starter",
    "standard": "affordable, balanced, medium term, popular",
    "premium": "expensive, full features, long term, advanced"
}

# Convert plans to DataFrame
plan_df = pd.DataFrame(list(plans.items()), columns=["plan", "features"])

# Vectorize plan features
vectorizer = CountVectorizer()
plan_vectors = vectorizer.fit_transform(plan_df["features"])

def recommend_plan(user_status):
    """
    Recommend a subscription plan based on user status
    """
    if user_status == "inactive":
        return "basic"
    elif user_status == "active":
        return "premium"
    else:
        return "standard"

# Example usage
if __name__ == "__main__":
    for idx, row in data.iterrows():
        suggestion = recommend_plan(row["Status"])
        print(f"User: {row['Name']} ({row['Email']}) -> Suggested Plan: {suggestion}")


