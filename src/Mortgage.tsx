import { useState } from "react";
import "./App.css";
import {
  calculateMortgage,
  generatePaymentsTable,
  MAX_PAYMENTS,
  parseAmount,
  PaymentRow,
} from "./mortgageLogic";

function App() {
  // Inputs are kept as typed and parsed on submit, so partial values such as
  // "1169." aren't rewritten while typing.
  const [principal, setPrincipal] = useState("0");
  const [interest, setInterest] = useState("0");
  const [length, setLength] = useState("0");
  const [payment, setPayment] = useState("0");
  const [results1, setResults1] = useState("");
  const [results2, setResults2] = useState<PaymentRow[]>([]);
  const [error2, setError2] = useState("");

  return (
    <>
      <div style={{ backgroundColor: "salmon" }}>
        <p style={{ color: "black" }}>
          {" "}
          N.B. This was knocked out in a couple hours and is likely to be
          inaccurate. This is not financial advice.
        </p>
      </div>
      <h1>Mortgage Calculator</h1>
      <h2>Calculate Mortgage</h2>
      <div className="card">
        <label> Principal</label>
        <input
          type="text"
          inputMode="decimal"
          value={principal}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setPrincipal(e.target.value)
          }
        ></input>
        <label> Interest</label>
        <input
          type="number"
          min="0"
          step="any"
          value={interest}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setInterest(e.target.value)
          }
        ></input>
        <label> Length (years)</label>
        <input
          type="number"
          min="0"
          step="any"
          value={length}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setLength(e.target.value)
          }
        ></input>
        <button
          onClick={(e) => {
            e.preventDefault();
            const amount = parseAmount(principal);
            const rate = parseAmount(interest);
            const years = parseAmount(length);
            const months = Math.round(years * 12);
            if (!(amount > 0) || Number.isNaN(rate) || !(months >= 1)) {
              setResults1(
                "Please enter a principal and length above 0, and an interest rate of 0 or more."
              );
              return;
            }
            const mortgage = calculateMortgage(
              amount,
              1 + rate / 12 / 100,
              months
            );
            setResults1(
              `Your mortgage of £${amount} with interest rate ${rate}% paid over ${years} years would cost you £${mortgage.monthlyCost.toFixed(
                2
              )} per month`
            );
          }}
        >
          {" "}
          Submit
        </button>
        <h3>{results1}</h3>
      </div>
      <h2>Monthly Payments Table</h2>
      <div className="card">
        <label> Principal</label>
        <input
          type="text"
          inputMode="decimal"
          value={principal}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setPrincipal(e.target.value)
          }
        ></input>
        <label> Interest</label>
        <input
          type="number"
          min="0"
          step="any"
          value={interest}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setInterest(e.target.value)
          }
        ></input>
        <label> payment</label>
        <input
          type="text"
          inputMode="decimal"
          value={payment}
          onInput={(e: React.ChangeEvent<HTMLInputElement>) =>
            setPayment(e.target.value)
          }
        ></input>
      </div>
      <button
        onClick={(e) => {
          e.preventDefault();
          setResults2([]);
          setError2("");
          const amount = parseAmount(principal);
          const rate = parseAmount(interest);
          const monthly = parseAmount(payment);
          if (!(amount > 0) || Number.isNaN(rate) || !(monthly > 0)) {
            setError2(
              "Please enter a principal and payment above 0, and an interest rate of 0 or more."
            );
            return;
          }
          const table = generatePaymentsTable(
            amount,
            1 + rate / 12 / 100,
            monthly
          );
          if (table.status === "paidOff") {
            setResults2(table.rows);
          } else if (table.status === "neverPaidOff") {
            setError2(
              "This payment doesn't cover the monthly interest, so the mortgage would never be paid off."
            );
          } else {
            setError2(
              `At this rate the mortgage would take more than ${Math.floor(
                MAX_PAYMENTS / 12
              )} years to pay off.`
            );
          }
        }}
      >
        {" "}
        Submit
      </button>
      {error2 && <h3>{error2}</h3>}
      {results2.length > 0 && (
        <>
          <h3>
            {" "}
            You would make a total of {results2.length} payments over{" "}
            {Math.floor(results2.length / 12)} years and {results2.length % 12}{" "}
            months
          </h3>
          <table id="results">
            <thead>
              <tr>
                <th>Remaining</th>
                <th>Interest</th>
                <th>Payment</th>
                <th>Now Remaining</th>
              </tr>
            </thead>
            <tbody>
              {results2.map((result, i) => (
                <tr key={i}>
                  <td>{result.remaining.toFixed(0)}</td>
                  <td>{result.interest.toFixed(0)}</td>
                  <td>{result.payment.toFixed(0)}</td>
                  <td>{result.nowRemaining.toFixed(0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

export default App;
