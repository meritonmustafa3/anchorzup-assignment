import { useEffect, useState } from "react";

function App() {
  const [keyword, setKeyword] = useState("");
  const [matchType, setMatchType] = useState("contains");
  const [actionType, setActionType] = useState("highlight");
  const [highlightColor, setHighlightColor] = useState("#ff6666");
  const [tooltipLabel, setTooltipLabel] = useState("");

  const [rules, setRules] = useState([]);

  const [inputText, setInputText] = useState("");

  const [segments, setSegments] = useState([]);
  const [rulesUsedLine, setRulesUsedLine] = useState("");

  const showColorPicker = actionType === "highlight";

  async function refreshRules() {
    try {
      const res = await fetch("/api/rules");
      setRules(await res.json());
    } catch (err) {
      console.warn("couldn't load rules", err);
    }
  }

  useEffect(() => {
    refreshRules();
  }, []);

  async function handleAddRule(e) {
    e.preventDefault();

    const payload = {
      keyword,
      matchType,
      actionType,
      highlightColor,
      tooltipLabel: tooltipLabel || undefined,
    };

    const res = await fetch("/api/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      alert(body.error || "could not save");
      return;
    }

    setKeyword("");
    refreshRules();
  }

  async function handleProcess() {
    const res = await fetch("/api/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: inputText }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      alert(body.error || "could not process");
      return;
    }

    const json = await res.json();

    setSegments(json.segments || []);

    if (json.appliedRuleIds && json.appliedRuleIds.length > 0) {
      setRulesUsedLine(
        "Rules used in this run: " + json.appliedRuleIds.join(", ")
      );
    } else {
      setRulesUsedLine("No rule matched this text.");
    }
  }

  return (
    <main className="wrap">
      <h1>Text rule filter</h1>
      <p className="lead">
        Add keywords, paste copy, hit process — highlighted bits or dotted tooltips depending on what you picked.
      </p>

      <section className="panel">
        <h2>Rules</h2>
        <form className="grid" onSubmit={handleAddRule}>
          <label>
            Keyword
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              required
              placeholder="e.g. urgent"
            />
          </label>

          <label>
            Match type
            <select
              value={matchType}
              onChange={(e) => setMatchType(e.target.value)}
            >
              <option value="contains">contains</option>
              <option value="startsWith">starts with</option>
              <option value="exact">exact word</option>
            </select>
          </label>

          <label>
            Action
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
            >
              <option value="highlight">highlight</option>
              <option value="tooltip">tooltip</option>
            </select>
          </label>

          {showColorPicker ? (
            <label>
              Highlight color
              <input
                type="color"
                value={highlightColor}
                onChange={(e) => setHighlightColor(e.target.value)}
              />
            </label>
          ) : (
            <label>
              Tooltip label
              <input
                type="text"
                value={tooltipLabel}
                onChange={(e) => setTooltipLabel(e.target.value)}
                placeholder="e.g. IMPORTANT"
                required
              />
            </label>
          )}

          <button type="submit">Add rule</button>
        </form>

        <ul className="rule-list">
          {rules.length === 0 && <li>No saved rules.</li>}
          {rules.map((r) => {
            let extra = "";
            if (r.actionType === "highlight") {
              extra = "color " + r.highlightColor;
            } else {
              extra = 'tooltip "' + r.tooltipLabel + '"';
            }
            return (
              <li key={r.id}>
                #{r.id} · {r.matchType} “{r.keyword}” → {r.actionType} ({extra})
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel">
        <h2>Text</h2>
        <textarea
          rows={6}
          placeholder="Paste your text here…"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <button type="button" onClick={handleProcess}>
          Process text
        </button>
      </section>

      <section className="panel">
        <h2>Result</h2>
        <p className="muted">{rulesUsedLine}</p>
        <div className="output" aria-live="polite">
          {segments.map((part, i) => {
            if (!part.match) {
              return <span key={i}>{part.text}</span>;
            }
            if (part.match.kind === "highlight") {
              return (
                <span
                  key={i}
                  className="hl"
                  style={{ backgroundColor: part.match.color }}
                >
                  {part.text}
                </span>
              );
            }
            return (
              <span key={i} className="tt" title={part.match.label}>
                {part.text}
              </span>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default App;
