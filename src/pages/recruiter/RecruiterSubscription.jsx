import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/apiPaths";

// BASE_URL from apiPaths.js

const plans = [
  {
    name: "Hot Vacancy",
    key: "hot-vacancy",
    price: 1650,
    locations: 5,
    applicants: "Unlimited",
    contact: "Yes",
  },
  {
    name: "Classified",
    key: "classified",
    price: 850,
    locations: 3,
    applicants: 500,
    contact: "Yes",
  },
  {
    name: "Standard",
    key: "standard",
    price: 400,
    locations: 1,
    applicants: 200,
    contact: "No",
  },
];

const RecruiterSubscription = () => {
  const navigate = useNavigate();

  const buyPlan = async (planKey) => {
    const token = localStorage.getItem("token");

    const res = await fetch(`${BASE_URL}/api/subscription/buy`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ planKey }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("Subscription Activated");
      navigate("/recruiter/dashboard");
    } else {
      alert(data.message);
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Recruiter Subscription Plans</h2>

      <div style={{ display: "flex", gap: 30 }}>
        {plans.map((plan) => (
          <div
            key={plan.key}
            style={{
              border: "1px solid #ccc",
              padding: 20,
              width: 250,
            }}
          >
            <h3>{plan.name}</h3>
            <p>Price: ₹{plan.price}</p>
            <p>Locations: {plan.locations}</p>
            <p>Applicants: {plan.applicants}</p>
            <p>Contact Visible: {plan.contact}</p>

            <button onClick={() => buyPlan(plan.key)}>
              Buy Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecruiterSubscription;
