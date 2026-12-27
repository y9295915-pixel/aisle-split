"use strict";
const $ = id => document.getElementById(id);
const form = document.querySelector("form");
const quick = form.querySelector("input");
$("choices").textContent = aisles.join(" · ");
function dirty() {
  $("print").disabled = true;
  $("count").textContent = "Update needed";
  $("list").replaceChildren();
}
$("lines").oninput = $("catalog").oninput = dirty;

function build(extra = "") {
  const source = [$("lines").value, extra].filter(Boolean).join("\n");
  let rows;
  try {
    rows = group(source.split("\n"),catalog($("catalog").value));
  } catch (error) {
    $("settings").open = true;
    $("error").textContent = error.message;
    $("catalog").focus();
    return false;
  }
  $("lines").value = source;
  $("error").textContent = "";
  const list = $("list");
  const checked = new Set([...list.querySelectorAll("input:checked")].map(el=>el.value));
  list.replaceChildren();
  const occurrences = new Map();
  let last = "";
  for (const row of rows) {
    if (last !== row.aisle) {
      last = row.aisle;
      const title = document.createElement("h3");
      title.textContent = last;
      if (last === "Review") title.className = "warn";
      list.append(title);
    }
    const label = document.createElement("label");
    label.className = "row";
    label.title = row.sources.join("\n");
    const box = document.createElement("input");
    box.type = "checkbox";
    const key = JSON.stringify([row.aisle,row.sources]);
    const index = occurrences.get(key) || 0;
    occurrences.set(key,index+1);
    box.value = key + index;
    box.checked = checked.has(box.value);
    const name = document.createElement("span");
    name.textContent = row.name;
    const amount = document.createElement("b");
    const unit = row.amount > 1000 ? row.unit.replace(/^(can|cup|bag|box)\b/, u => u==="box" ? "boxes" : u+"s") : row.unit;
    amount.textContent = [row.amount===null ? "" : row.amount/1000,unit].join(" ").trim();
    label.append(box,name,amount);
    list.append(label);
  }
  $("count").textContent = rows.length+(rows.length===1 ? " item" : " items");
  $("print").disabled = !rows.length;
  return true;
}
$("build").onclick = ()=>build();
form.onsubmit = e=>{
  e.preventDefault();
  if (quick.value.trim() && build(quick.value.trim())) quick.value = "";
};
$("demo").onclick = ()=>{
  const sample = "2 carrots, chopped\n1 can of carrots\n2 tins carrots\n1 (14 oz) can carrots\n1 cup frozen peas\n1 cup canned peas\n1 can beer";
  if (!$("lines").value.trim()) build(sample);
  else $("error").textContent = "Clear the recipe box first to try the example.";
};
$("print").onclick = ()=>window.print();
