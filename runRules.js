function regexSafe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scanContains(haystack, needle) {
  const found = [];
  if (!needle) return found;
  let at = 0;
  while (at <= haystack.length - needle.length) {
    const i = haystack.indexOf(needle, at);
    if (i === -1) break;
    found.push({ start: i, end: i + needle.length });
    at = i + 1;
  }
  return found;
}

function scanStartsWith(haystack, needle) {
  const found = [];
  if (!needle) return found;
  for (let i = 0; i <= haystack.length - needle.length; i += 1) {
    if (haystack.slice(i, i + needle.length) !== needle) continue;
    const okBefore = i === 0 || /[^a-zA-Z0-9]/.test(haystack[i - 1]);
    if (okBefore) found.push({ start: i, end: i + needle.length });
  }
  return found;
}

function scanExact(haystack, needle) {
  const found = [];
  if (!needle) return found;
  const re = new RegExp(`\\b${regexSafe(needle)}\\b`, "g");
  let m;
  while ((m = re.exec(haystack)) !== null) {
    found.push({ start: m.index, end: m.index + m[0].length });
  }
  return found;
}

function gatherForRule(haystack, rule) {
  switch (rule.matchType) {
    case "contains":
      return scanContains(haystack, rule.keyword);
    case "startsWith":
      return scanStartsWith(haystack, rule.keyword);
    case "exact":
      return scanExact(haystack, rule.keyword);
    default:
      return [];
  }
}

function rangeClash(a, b) {
  return !(a.end <= b.start || a.start >= b.end);
}

function stitchUp(haystack, rulesInOrder) {
  const pool = [];
  for (const rule of rulesInOrder) {
    const bits = gatherForRule(haystack, rule);
    for (const bit of bits) {
      pool.push({
        start: bit.start,
        end: bit.end,
        ruleId: rule.id,
        rule,
      });
    }
  }

  pool.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.ruleId !== b.ruleId) return a.ruleId - b.ruleId;
    return a.end - b.end;
  });

  const picked = [];
  for (const hit of pool) {
    const blocked = picked.some((x) => rangeClash(x, hit));
    if (!blocked) picked.push(hit);
  }

  picked.sort((a, b) => a.start - b.start);

  const segments = [];
  let pos = 0;
  for (const hit of picked) {
    if (pos < hit.start) {
      segments.push({ text: haystack.slice(pos, hit.start), match: null });
    }
    const chunk = haystack.slice(hit.start, hit.end);
    const r = hit.rule;
    if (r.actionType === "highlight") {
      segments.push({
        text: chunk,
        match: {
          kind: "highlight",
          color: r.highlightColor || "#ffcccc",
        },
      });
    } else {
      segments.push({
        text: chunk,
        match: {
          kind: "tooltip",
          label: r.tooltipLabel || "Note",
        },
      });
    }
    pos = hit.end;
  }
  if (pos < haystack.length) {
    segments.push({ text: haystack.slice(pos), match: null });
  }

  const appliedRuleIds = [...new Set(picked.map((p) => p.ruleId))].sort(
    (a, b) => a - b
  );
  return { segments, appliedRuleIds };
}

function runRulesOnText(haystack, rules) {
  const sorted = [...rules].sort((a, b) => a.id - b.id);
  return stitchUp(haystack, sorted);
}

module.exports = { runRulesOnText };
