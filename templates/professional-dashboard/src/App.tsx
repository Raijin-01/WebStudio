import { useState } from "react";
import { Navigation } from "@webstudio/ui-components";
const readings = [
  { service: "Search", ms: 42 },
  { service: "Catalog", ms: 68 },
  { service: "Billing", ms: 51 },
];
export function App() {
  const [filter, setFilter] = useState("");
  const rows = readings.filter((r) =>
    r.service.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <main className="ws-container ws-stack">
      <Navigation
        links={[
          { href: "#services", label: "Services" },
          { href: "#summary", label: "Summary" },
        ]}
      />
      <h1 className="ws-title">Service latency</h1>
      <label>
        Filter services{" "}
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </label>
      <p id="summary" role="status">
        {rows.length} matching {rows.length === 1 ? "service" : "services"}
      </p>
      <table id="services">
        <caption>Latest sample per service</caption>
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Response time (ms)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.service}>
              <th scope="row">{r.service}</th>
              <td>{r.ms}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>No matching measurements.</p>}
    </main>
  );
}
