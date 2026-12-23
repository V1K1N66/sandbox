"""Local Chromium fixture tests; no live Nexus/Steam requests."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch_persistent_context(tmp,executable_path="/usr/bin/chromium",headless=True,args=["--no-sandbox",f"--disable-extensions-except={ROOT}",f"--load-extension={ROOT}"])
    worker=browser.service_workers[0] if browser.service_workers else browser.wait_for_event("serviceworker",timeout=20000)
    extid=worker.url.split("/")[2]
    # Simulate an existing v0.5.6 browser profile; keep legacy values and history.
    worker.evaluate('''async()=>{await chrome.storage.local.set({schemaVersion:3,activeProfileId:"cp",profiles:[{id:"cp",name:"Cyberpunk 2077",domain:"cyberpunk2077",platform:"Steam",latestGameVersion:"2.5.1",latestGameVersionMode:"auto",latestGameVersionSource:"Steam public branch description",latestSteamBuild:"27201887",latestGameUpdateAt:"2026-12-08T04:01:40Z",compatibilityTargetMode:"auto",compatibilityTarget:"2.5.1",installedVersion:"2.5.1",installedBuildId:"27201887",updateAliases:["Patch 2.5.1"],mods:[]},{id:"ron",name:"Ready or Not",domain:"readyornot",platform:"Steam",latestGameVersion:"1.6",latestGameVersionMode:"manual",compatibilityTargetMode:"auto",updateAliases:["The Fifth Gate","TFG"],mods:[]}]})}''')
    popup=browser.new_page()
    errors=[]
    popup.on("pageerror",lambda e: errors.append(str(e)))
    popup.goto(f"chrome-extension://{extid}/popup/popup.html")
    popup.locator(".profile").first.wait_for()
    assert popup.locator(".profile").count()==2
    assert "v2.5.1" in popup.locator(".profile").first.inner_text()
    assert popup.locator("#selectedEditor").evaluate("(e)=>e.open")==False
    assert not popup.get_by_text("Installed Steam build",exact=True).count()
    assert not popup.locator("#latestSteamBuild").is_visible()
    popup.locator("#selectedEditor summary").click()
    assert popup.locator("#editTargetVersion").input_value()=="2.5.1"
    assert popup.locator("#targetModeBadge").inner_text()=="Automatic"
    popup.locator("#advancedVersion summary").click()
    assert popup.locator("#latestSteamBuild").inner_text()=="27201887"
    popup.locator("#editTargetVersion").fill("2.3.1")
    popup.locator("#saveProfile").click()
    popup.wait_for_timeout(400)
    assert "Target: 2.3.1" in popup.locator(".profile").first.inner_text()
    saved=worker.evaluate('''async()=> (await chrome.storage.local.get("profiles")).profiles[0]''')
    assert saved["compatibilityTarget"]=="2.3.1"
    assert saved["latestGameVersionMode"]=="auto",saved
    assert saved["keywordTarget"]=="2.5.1",saved
    assert saved["installedBuildId"]=="27201887"
    popup.locator("#selectedEditor summary").click()
    popup.locator("#resetTarget").click()
    popup.locator("#saveProfile").click()
    popup.wait_for_timeout(300)
    saved=worker.evaluate('''async()=> (await chrome.storage.local.get("profiles")).profiles[0]''')
    assert saved["compatibilityTargetMode"]=="auto"
    assert saved["latestGameVersion"]=="2.5.1"
    html="""<!doctype html><html><head><title>Fixture Nexus Mods</title></head><body><main id="main">
    <a href="/cyberpunk2077">Cyberpunk 2077</a><h1>World War Weapon Pack 2</h1>
    <div id="description"><p>Example description.</p><h3>Notes:</h3><p>Works for 2.5 and 2.51. Also included is a 2.31 version.</p>
    <div id="ai-disclosure"><p>Requires Fake Framework. Tested and working on 2.5.1.</p></div>
    <p>Level 9 requirement</p></div></main></body></html>"""
    browser.route("https://www.nexusmods.com/**",lambda r:r.fulfill(status=200,content_type="text/html",body=html))
    mod=browser.new_page()
    mod.goto("https://www.nexusmods.com/cyberpunk2077/mods/1234")
    panel=mod.locator("#mca-compatibility-assistant")
    panel.get_by_text("Likely compatible",exact=True).wait_for(timeout=15000)
    assert "Author notes" in panel.inner_text()
    assert "Fake Framework" not in panel.inner_text()
    check=worker.evaluate('''async()=> (await chrome.storage.local.get("lastModCheck")).lastModCheck''')
    assert check["verdict"]=="likely_compatible" and check["confidence"]=="medium",check
    assert not any(x["source"]=="AI disclosure" for x in check["matchedEvidence"])
    assert not check["compatibilityDetails"]["modCompatibility"]["dependencies"]
    # Dynamic content is rescanned and can change the verdict.
    mod.evaluate('''()=>{const p=document.createElement("p");p.textContent="Does not work on v2.5.1.";document.querySelector("#description").append(p)}''')
    panel.get_by_text("Potentially incompatible",exact=True).wait_for(timeout=15000)
    panel.get_by_role("button",name="Minimize").click()
    panel.get_by_role("button",name="Expand").wait_for()
    panel.get_by_role("button",name="Expand").click()
    panel.get_by_role("button",name="×").click()
    assert panel.count()==0
    mod.evaluate('''()=>document.querySelector("#description").append(document.createElement("p"))''')
    mod.wait_for_timeout(1500)
    assert panel.count()==0,"Closed panel reopened unexpectedly"
    assert not errors,errors
    browser.close()
print("Chromium fixture passed: popup, migration, target override/reset, keyword scope, DOM extraction, dynamic rescan, minimize/close.")
