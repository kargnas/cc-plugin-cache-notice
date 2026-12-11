export const STATUS_MARKS = Object.freeze({ kept: "🟢", low: "🟡", broke: "🔴" });
export const TURN_MARKS = Object.freeze({ final: "📊", running: "📈" });
export const LINE_PREFIXES = Object.freeze([...Object.values(STATUS_MARKS), ...Object.values(TURN_MARKS)]);
