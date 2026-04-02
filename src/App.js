import React, { useMemo, useState, useEffect, useRef } from "react";

const styles = {
  container: { fontFamily: "Arial", background: "#f5f6f8", minHeight: "100vh" },
  header: {
    background: "#fff",
    padding: "12px 20px",
    borderBottom: "1px solid #ddd",
    position: "sticky",
    top: 0,
    zIndex: 20,
    display: "flex",
    justifyContent: "space-between",
  },
  btn: {
    padding: "8px 12px",
    marginLeft: "6px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    color: "#fff",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  section: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    marginBottom: "12px",
    background: "#fff",
  },
  active: { border: "2px solid #2563eb" },
  sticky: { position: "sticky", top: "60px", zIndex: 15 },
};

const sections = [
  {
    title: "Call Opening",
    critical: true,
    items: [
      { label: "Greeting" },
      { label: "Introduce yourself" },
      { label: "Mention TekWissen – ITES company" },
      { label: "Confirm candidate identity" },
    ],
  },
  {
    title: "Quality Disclaimer",
    critical: true,
    items: [
      {
        label: "Inform call monitoring",
        hint: "Calls may be monitored for quality",
      },
      { label: "Get consent" },
    ],
  },
  { title: "Rapport", items: [{ label: "Friendly opener" }] },
  {
    title: "Job Introduction",
    items: [
      { label: "Explain role" },
      { label: "Mention client" },
      { label: "Highlight requirements" },
    ],
  },
  {
    title: "Experience",
    items: [
      { label: "Current role" },
      { label: "Relevant experience" },
      { label: "Projects" },
    ],
  },
  {
    title: "Open Questions",
    critical: true,
    items: [
      { label: "Ask minimum 3 open-ended questions" },
      { label: "Capture responses" },
    ],
  },
  {
    title: "Pay Rate",
    items: [{ label: "Ask expected pay" }, { label: "Negotiate" }],
  },
  {
    title: "Work Authorization",
    critical: true,
    items: [
      {
        label: "Work authorization confirmed",
        hint: "Ask sponsorship / eligibility / permit",
      },
    ],
  },
  {
    title: "BGC",
    items: [
      {
        label: "Explain background check",
        hint: "Education + 7 years + criminal",
      },
    ],
  },
  {
    title: "Candidate Details",
    items: [
      { label: "Full name" },
      { label: "Phone + Email" },
      { label: "Preferred mode" },
      { label: "Location" },
    ],
  },
  { title: "Education", items: [{ label: "Reconfirm education" }] },
  {
    title: "Availability",
    items: [
      { label: "Interview availability" },
      { label: "Offers" },
      { label: "Notice period" },
    ],
  },
  {
    title: "RTR",
    critical: true,
    items: [{ label: "Explain RTR" }, { label: "Get confirmation" }],
  },
  {
    title: "Closing",
    items: [
      { label: "Ask if he has questions & Share contact" },
      { label: "Thank candidate" },
    ],
  },
  {
    title: "Post Call",
    critical: true,
    items: [{ label: "Update CEIPAL" }, { label: "Add notes" }],
  },
];

export default function App() {
  const [checked, setChecked] = useState({});
  const [saved, setSaved] = useState([]);
  const [name, setName] = useState("");

  const sectionRefs = useRef([]);
  const prevCompleted = useRef({});

  useEffect(() => {
    const data = localStorage.getItem("qa_calls");
    if (data) setSaved(JSON.parse(data));
  }, []);

  const toggle = (key) => setChecked((p) => ({ ...p, [key]: !p[key] }));

  // score fix
  const { total, done, score } = useMemo(() => {
    let t = 0,
      d = 0;
    sections.forEach((s, si) =>
      s.items.forEach((_, ii) => {
        t++;
        if (checked[`${si}-${ii}`]) d++;
      })
    );
    return { total: t, done: d, score: Math.round((d / (t || 1)) * 100) };
  }, [checked]);

  // critical check
  const missingCritical = sections
    .filter((s) => s.critical)
    .some((s, si) => s.items.some((_, ii) => !checked[`${si}-${ii}`]));

  // active section
  const currentSection = sections.findIndex((s, si) =>
    s.items.some((_, ii) => !checked[`${si}-${ii}`])
  );

  // scroll only on completion
  useEffect(() => {
    sections.forEach((s, si) => {
      const complete = s.items.every((_, ii) => checked[`${si}-${ii}`]);
      if (complete && !prevCompleted.current[si]) {
        sectionRefs.current[si + 1]?.scrollIntoView({ behavior: "smooth" });
      }
      prevCompleted.current[si] = complete;
    });
  }, [checked]);

  const save = () => {
    if (missingCritical) {
      alert("Complete critical steps");
      return;
    }
    const entry = {
      name: name || "Unnamed",
      score,
      date: new Date().toLocaleString(),
    };
    const updated = [entry, ...saved];
    setSaved(updated);
    localStorage.setItem("qa_calls", JSON.stringify(updated));
  };

  const exportCSV = () => {
    const csv = [
      "Name,Score,Date",
      ...saved.map((c) => `${c.name},${c.score},${c.date}`),
    ].join("\n");
    const blob = new Blob([csv]);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "qa_calls.csv";
    link.click();
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>Recruiter QA Tool</div>
        <div>
          <button
            style={{ ...styles.btn, background: "#2563eb" }}
            onClick={exportCSV}
          >
            Export
          </button>
          <button
            style={{ ...styles.btn, background: "#16a34a" }}
            onClick={save}
          >
            Save
          </button>
        </div>
      </div>

      <div style={{ padding: 20 }}>
        {/* Sticky QA */}
        <div style={styles.sticky}>
          <div
            style={{
              background: "#fff",
              padding: 10,
              border: "1px solid #ddd",
            }}
          >
            <div>
              {done}/{total}
            </div>
            <div>Score: {score}%</div>
            {missingCritical && (
              <div style={{ color: "red" }}>⚠ Critical steps missing</div>
            )}
          </div>
        </div>

        <input
          style={styles.input}
          placeholder="Candidate Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {sections.map((s, si) => (
          <div
            key={si}
            ref={(el) => (sectionRefs.current[si] = el)}
            style={{
              ...styles.section,
              ...(si === currentSection ? styles.active : {}),
            }}
          >
            <strong>{s.title}</strong>

            {s.items.map((it, ii) => {
              const key = `${si}-${ii}`;
              return (
                <div
                  key={key}
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={!!checked[key]}
                      onChange={() => toggle(key)}
                    />{" "}
                    {it.label}
                  </label>

                  {it.hint && (
                    <span title={it.hint} style={{ cursor: "pointer" }}>
                      💡
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        <h3>Saved</h3>
        {saved.map((c, i) => (
          <div key={i}>
            {c.name} - {c.score}%
          </div>
        ))}
      </div>
    </div>
  );
}
