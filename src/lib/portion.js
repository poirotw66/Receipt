// Keep ratios exact until display, including when halving a small spoonful.
function ratio(amount) {
  if (/^\d+\/[1-9]\d*$/.test(amount)) return amount.split("/").map(Number);
  if (!/^\d+(?:\.\d+)?$/.test(amount)) return;
  const [whole, fraction = ""] = amount.split(".");
  return [Number(whole + fraction), 10 ** fraction.length];
}

export function numeric(amount) {
  const pair = ratio(amount);
  if (pair) return pair[0] / pair[1];
}

export function fixedPerBatch(name, amount, unit) {
  return /外鍋|炸油/.test(name) || (name === "中性油" && unit === "公升" && Number(amount) >= 1);
}

function display(n, d) {
  let a = n, b = d;
  while (b) [a, b] = [b, a % b];
  n /= a;
  d /= a;
  if (100 % d === 0) return String(n / d);
  const whole = Math.floor(n / d);
  return (whole ? whole + " 又 " : "") + (n % d) + "/" + d;
}

export function portion(name, amount, unit, original, target) {
  if (![original, target].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError("人份必須是正整數");
  }
  const pair = ratio(amount.trim());
  if (original === target || !pair) return amount + unit;
  if (fixedPerBatch(name, amount, unit)) return amount + unit + "（每鍋）";
  const scaled = display(pair[0] * target, pair[1] * original);
  // An annotated weight refers to the original number of pieces.
  const scaledUnit = unit.replace(/（(共?)約\s*(\d+)\s*(公?克)）/g,
    (_, total, weight, grams) => "（" + total + "約 " + display(Number(weight) * target, original) + " " + grams + "）");
  return scaled + scaledUnit;
}
