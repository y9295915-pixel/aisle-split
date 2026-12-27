"use strict";

const aisles = ["Produce", "Meat & Seafood", "Frozen", "Canned", "Dairy & Eggs",
  "Bakery", "Deli", "Pantry", "Spices", "Beverages", "Household", "Other"];
const flexible = new Set(["Produce", "Meat & Seafood", "Other"]);
const clean = s => s.toLowerCase().trim().replace(/\s+/g, " ");

function catalog(text) {
  const map = new Map();
  for (const [i, row] of text.split("\n").entries()) {
    if (!row.trim()) continue;
    const [label, ...names] = row.split("|").map(clean);
    const aisle = aisles.find(a => clean(a) === label);
    if (!aisle || !names.length || names.some(n => !n || map.has(n)) ||
        new Set(names).size !== names.length) {
      throw Error("Catalog line " + (i + 1) + ": check aisle, empty fields or duplicate names.");
    }
    for (const name of names) map.set(name, {name: names[0], aisle});
  }
  return map;
}

function parse(raw, map) {
  let text = clean(raw);
  if (!text) return null;
  const review = () => ({name: raw.trim(), aisle: "Review", unit: "", amount: null, form: ""});
  const qty = text.match(/^(\d{1,5}(?:\.\d{1,3})?)\s+/);
  if (qty) text = text.slice(qty[0].length);
  const amount = qty ? Math.round(Number(qty[1]) * 1000) : null;
  if (amount === 0 || (/^[^a-z]/.test(text) && !/^\(\d/.test(text))) return review();
  const pack = text.match(/^\((\d+(?:\.\d+)? (?:oz|g|ml|lb))\) (?:cans?|tins?) (?:of )?/);
  const measure = text.match(/^(cans?|tins?|cups?|kg|g|ml|l|oz|lbs?|tbsp|tsp|bags?|boxes|box|jars?) (?:of )?/);
  let unit = "";
  if (pack) {
    if (parseFloat(pack[1]) === 0) return review();
    unit = "can (" + pack[1] + ")";
    text = text.slice(pack[0].length);
  } else if (measure) {
    unit = measure[1].replace(/s$/, "").replace(/^boxe$/, "box").replace(/^tin$/, "can");
    text = text.slice(measure[0].length);
  }
  const canned = unit.startsWith("can") || /^canned /.test(text);
  const frozen = /^frozen /.test(text);
  if ((canned && frozen) || unit === "jar") return review();
  text = text.replace(/^(canned|frozen) /, "")
    .replace(/^(?:(?:chopped|diced|fresh|sliced|minced) )+/, "")
    .replace(/,? (?:chopped|diced|sliced|minced)$/, "");
  if (!/^[a-z][a-z '-]*$/.test(text) || /\b(?:canned|frozen|or|and|can|tin|jar)\b/.test(text)) return review();
  const base = text.replace(/^(?:small|medium|large) /, "");
  const {name, aisle} = map.get(text) || map.get(base) || {name: text, aisle: "Other"};
  const form = frozen ? "Frozen" : canned ? "Canned" : "";
  const target = form && flexible.has(aisle) ? form : aisle;
  return {name: form ? form.toLowerCase() + " " + name : name, aisle: target, unit, amount, form};
}

function group(lines, map) {
  const groups = new Map();
  for (const raw of lines) {
    const item = parse(raw, map);
    if (!item) continue;
    const key = item.amount === null ? Symbol() : JSON.stringify([item.aisle,item.form,item.name,item.unit]);
    if (!groups.has(key)) groups.set(key, {...item, sources: []});
    const row = groups.get(key);
    if (row.sources.length) row.amount += item.amount;
    row.sources.push(raw.trim());
  }
  return [...groups.values()].sort((a,b) => aisles.indexOf(a.aisle)-aisles.indexOf(b.aisle));
}

if (typeof module !== "undefined") module.exports = {catalog, group, parse};
