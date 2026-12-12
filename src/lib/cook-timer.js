export const maxSeconds = 24 * 3600;

// Keep the first check time of a range. Multiple stages in a step are separate choices.
export function checkTimes(text) {
  const choices = new Set();
  const pattern = /(?<![\d./])(\d+(?:\.\d+)?)\s*(?:[～~–—至到-]\s*\d+(?:\.\d+)?\s*)?(小時|分鐘|秒鐘?)/gu;
  for (const match of text.matchAll(pattern)) {
    const before = text.slice(0, match.index).trimEnd();
    const after = text.slice(match.index + match[0].length).trimStart();
    // Storage deadlines and offsets from package instructions aren't cooking durations.
    if (/^(?:內|前|以內)/.test(after) ||
        /(?:少煮|少約|提早|縮短|減少|不超過|最後|還剩|倒數|前)\s*(?:約)?$/.test(before)) continue;
    const unit = match[2];
    const seconds = Math.round(Number(match[1]) * (unit === "小時" ? 3600 : unit === "分鐘" ? 60 : 1));
    if (seconds > 0 && seconds <= maxSeconds) choices.add(seconds);
  }
  return [...choices];
}

export function clockText(seconds) {
  const hours = Math.floor(seconds / 3600);
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (hours) parts.unshift(hours);
  return parts.map(value => String(value).padStart(2, "0")).join(":");
}

export function readDuration(minutes, seconds) {
  if (!/^\d{1,4}$/.test(minutes || "0") || !/^\d{1,2}$/.test(seconds || "0") || Number(seconds) >= 60) return 0;
  const value = Number(minutes) * 60 + Number(seconds);
  return value <= maxSeconds ? value : 0;
}

export function remainingSeconds(timer, now) {
  return timer.end === null ? timer.left : Math.max(0, Math.ceil((timer.end - now) / 1000));
}
