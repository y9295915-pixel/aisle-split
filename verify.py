from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    p = browser.new_page()
    p.set_default_timeout(4000)
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("request",lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    p.goto(Path(__file__).resolve().with_name("index.html").as_uri())
    p.click("#demo")
    assert p.locator(".row").count()==6
    assert p.locator("h3").all_inner_texts()==["PRODUCE","FROZEN","CANNED","BEVERAGES"]
    assert p.locator(".row b").all_inner_texts()==["2","1 cup","3 cans","1 can (14 oz)","1 cup","1 can"]
    p.click("#demo")
    assert p.locator(".row").count()==6
    p.locator(".row input").last.check()
    quick = p.get_by_label("Quick add")
    quick.fill("Frozen peas")
    quick.press("Enter")
    assert p.locator(".row").count()==7
    assert p.locator(".row input").last.is_checked()
    assert p.locator(".row span").nth(2).inner_text()=="frozen peas"
    p.click("summary")
    p.fill("#catalog","Beverages|beer\nBad|test")
    quick.fill("Canned carrots")
    quick.press("Enter")
    assert quick.input_value()=="Canned carrots" and "line 2" in p.inner_text("#error")
    assert p.is_disabled("#print")
    p.fill("#catalog","Beverages|beer\nPantry|carrots")
    quick.press("Enter")
    assert "PANTRY" in p.locator("h3").all_inner_texts()
    p.fill("#lines","1 jar carrots\n<img src=x onerror=alert(1)>\n1 can peas")
    p.click("#build")
    assert p.locator("#list img").count()==0 and p.locator(".row").count()==3
    assert p.locator("h3").first.inner_text()=="REVIEW"
    p.set_viewport_size({"width":375,"height":812})
    assert p.evaluate("document.documentElement.scrollWidth<=375")
    p.emulate_media(media="print")
    assert not quick.is_visible() and p.locator(".row").first.is_visible()
    assert p.pdf().startswith(b"%PDF")
    assert not errors,errors
    browser.close()
    print("PASS offline Edge: example, quick add, recovery, safe text, mobile and print")
