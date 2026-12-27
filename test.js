const test = require("node:test");
const assert = require("node:assert/strict");
const {catalog,group,parse} = require("./aisles");
const map = catalog(`Produce|carrots|carrot
Produce|peas|pea
Meat & Seafood|fish
Beverages|beer
Canned|coconut milk
Pantry|tomato paste
Frozen|ice cream`);
test("recipe and quick add examples",()=>{
  for(const [aisle,lines] of Object.entries({
    Produce:["2 carrots, chopped","2 chopped carrots","fresh carrots"],
    Frozen:["1 cup frozen peas","Frozen peas","frozen fish","frozen mango"],
    Canned:["1 can of carrots","1 (14 oz) can carrots","1 can carrots","1 can peas",
      "1 cup canned peas","Canned carrots","2 tins of peas","1 can coconut milk"],
    Pantry:["1 can tomato paste"], Beverages:["1 can beer"], Other:["quince"]
  })) for(const line of lines) assert.equal(parse(line,map).aisle,aisle,line);
});
test("only merge matching forms, units and package sizes",()=>{
  const rows=group(["2 carrots","1 carrot","1 can carrots","2 tins of carrots",
    "1 cup canned carrots","1 (14 oz) can carrots","2 (15 oz) cans carrots","1 frozen carrot"],map);
  assert.deepEqual(rows.map(r=>[r.name,r.unit,r.amount/1000]),[
    ["carrots","",3],["frozen carrots","",1],["canned carrots","can",3],
    ["canned carrots","cup",1],["canned carrots","can (14 oz)",1],["canned carrots","can (15 oz)",2]]);
});
test("decimals, missing amounts and review",()=>{
  assert.equal(group(["4 medium carrots","2 carrots"],map)[0].amount,6000);
  assert.equal(group(["0.1 kg carrots","0.2 kg carrot"],map)[0].amount,300);
  assert.equal(group(["peas","peas","1 pea"],map).length,3);
  for(const line of ["1/2 cup peas","1 jar carrots","1 can frozen peas","0 peas",
    "2 carrots and peas","1.2345 peas","<script>","青豆"]) assert.equal(parse(line,map).aisle,"Review",line);
});
test("catalog integrity and override policy",()=>{
  for(const text of ["Bad|pear","Produce|","Produce|pear|Pear","Pantry|beans\nOther|beans"])
    assert.throws(()=>catalog(text));
  for (const aisle of ["Bakery","Pantry","Beverages","Dairy & Eggs","Canned","Frozen","Household","Spices","Deli"])
    assert.equal(parse("frozen carrots",catalog(aisle+"|carrots")).aisle,aisle);
});
test("every nonblank source is accounted for once",()=>{
  const lines = [];
  for(let i=1;i<=150;i++) for(const form of ["","frozen ","canned "]) lines.push(i+" "+form+"peas");
  const rows = group(lines,map);
  assert.deepEqual(rows.map(r=>r.amount),[11325000,11325000,11325000]);
  assert.deepEqual(rows.flatMap(r=>r.sources).sort(),lines.sort());
});
