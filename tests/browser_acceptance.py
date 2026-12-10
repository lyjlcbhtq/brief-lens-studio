"""Run the reader in a fresh desktop and mobile-sized Chrome context."""

import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
FIXTURES = json.loads((ROOT / "tests/classroom-fixtures.json").read_text(encoding="utf-8"))


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def replace_brief(page, value):
    page.locator("#edit-open").click()
    page.locator("#brief-input").fill(value)
    page.locator("#apply").click()


def open_source(page, mobile):
    if mobile:
        page.locator("#mobile-source").click()


def open_list(page, mobile):
    if mobile:
        page.locator("#mobile-list").click()


def screen(page, folder, name):
    if folder:
        page.evaluate("document.fonts.ready")
        page.evaluate("window.scrollTo(0, 0)")
        page.screenshot(path=str(folder / (name + ".png")), animations="disabled",
                        full_page=name == "01-source-citation")


def practice_reading(page, language, capture=None):
    page.locator("#practice-open").click()
    expect(page.locator("#practice-question")).to_be_focused()
    expect(page.locator("#practice-check")).to_be_disabled()
    for index, answer in enumerate((7, 13, 16)):
        if index == 0:
            page.locator('#practice-options input[value="8"]').check()
            page.locator("#practice-check").click()
            expect(page.locator("#practice-feedback")).to_contain_text("physical" if language == "en" else "具体")
            expect(page.locator("#practice-next")).to_be_hidden()
        page.locator('#practice-options input[value="' + str(answer) + '"]').check()
        page.locator("#practice-check").click()
        expect(page.locator("#practice-feedback")).to_contain_text(str(answer))
        expect(page.locator("#practice-next")).to_be_focused()
        if index == 1 and capture:
            screen(page, capture, "02-date-practice")
        page.locator("#practice-next").click()
    expect(page.locator("#practice-dialog")).to_be_hidden()
    expect(page.locator("#practice-open")).to_be_focused()


def exercise(browser, url, width, folder):
    mobile = width < 720
    height = 844 if mobile else 900
    context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=2)
    page = context.new_page()
    errors, traffic = [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("request", lambda req: traffic.append((req.method, req.url, req.post_data)))
    page.goto(url, wait_until="networkidle")
    expect(page.locator("#result-list [data-item]")).to_have_count(9)
    page.keyboard.press("Tab")
    expect(page.locator(".skip")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#workspace")).to_be_focused()
    page.locator('#summary [data-kind="deadline"]').click()
    expect(page.locator("#result-list [data-item]")).to_have_count(3)
    page.locator('#result-list [data-item="13-deadline"]').click()
    expect(page.locator("#source-lines .current")).to_contain_text("01/02/2027")
    expect(page.locator("#calendar-note")).to_contain_text("2")
    if mobile:
        expect(page.locator("#source-panel")).to_be_visible()
        open_list(page, mobile)
    else:
        screen(page, folder, "01-source-citation")
    practice_reading(page, "en", folder if not mobile else None)
    page.locator("#chinese").click()
    expect(page.locator("html")).to_have_attribute("lang", "zh-CN")
    practice_reading(page, "zh")
    if mobile:
        page.locator("#show-all").click()
        page.locator('#result-list [data-item="7-deliverable"]').click()
        expect(page.locator("#source-panel")).to_be_visible()
        screen(page, folder, "03-mobile-source")
        open_list(page, mobile)
        page.locator('#summary [data-kind="deadline"]').click()
    page.locator("#english").click()

    page.locator("#reading-open").click()
    page.locator("#large").check()
    page.locator("#spaced").check()
    page.keyboard.press("Escape")
    expect(page.locator("body")).to_have_class("large spaced")
    expect(page.locator("#reading-open")).to_be_focused()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#edit-open").click()
    page.locator("#clear").click()
    page.keyboard.press("Escape")
    expect(page.locator("#edit-open")).to_be_focused()
    expect(page.locator("#result-list [data-item]")).to_have_count(3)

    page.evaluate("document.fonts.ready")
    before_private = len(traffic)
    for fixture, missed, language in ((FIXTURES[0], 2, "en"), (FIXTURES[1], 3, "zh")):
        if language == "zh":
            page.locator("#chinese").click()
        text = "\n".join(fixture["lines"])
        replace_brief(page, text)
        expect(page.locator("#practice-open")).to_be_hidden()
        open_source(page, mobile)
        page.locator("#manual-open").click()
        expect(page.locator("#manual-line")).to_be_focused()
        expect(page.locator("#manual-save")).to_be_disabled()
        page.locator("#manual-line").select_option("1")
        expect(page.locator("#manual-save")).to_be_disabled()
        expect(page.locator("#manual-note")).to_contain_text("already listed" if language == "en" else "已在")
        page.locator("#manual-line").select_option(str(missed))
        expect(page.locator("#manual-quote")).to_have_text(fixture["lines"][missed - 1])
        if not mobile and language == "en":
            screen(page, folder, "04-recovering-a-missed-item")
        page.locator("#manual-save").focus()
        page.keyboard.press("Enter")
        row = page.locator('[data-item="' + str(missed) + '-deliverable"]')
        expect(row).to_be_focused()
        expect(row).to_contain_text(fixture["lines"][missed - 1])
        expect(page.locator(".manual-actions")).to_contain_text("Added by you" if language == "en" else "由你补录")
        row.click()
        expect(page.locator("#source-lines .current")).to_have_attribute("id", "source-line-" + str(missed))
        open_list(page, mobile)
        replace_brief(page, text)
        expect(row).to_be_visible()
        open_source(page, mobile)
        page.locator("#manual-open").click()
        page.locator("#manual-line").select_option(str(missed))
        expect(page.locator("#manual-save")).to_be_disabled()
        page.locator("#manual-kind").select_option("deadline")
        expect(page.locator("#manual-note")).to_contain_text("calendar" if language == "en" else "日历")
        page.locator("#manual-save").click()
        expect(page.locator(".manual-card")).to_have_count(2)
        with page.expect_download() as download:
            page.locator("#calendar").click()
        with TemporaryDirectory() as scratch:
            calendar = Path(scratch) / "dates.ics"
            download.value.save_as(calendar)
            content = calendar.read_text(encoding="utf-8")
            assert content.count("BEGIN:VEVENT") == len(fixture["calendarDates"])
            for day in fixture["calendarDates"]:
                assert "DTSTART;VALUE=DATE:" + day in content
        page.locator('[data-remove="' + str(missed) + '-deadline"]').click()
        page.locator('[data-remove="' + str(missed) + '-deliverable"]').click()
        expect(page.locator(".manual-card")).to_have_count(0)

    private_text = "Bring an item labelled <img src=x onerror=alert(1)> BRIEFLENS-LOCAL-476."
    replace_brief(page, private_text)
    expect(page.locator("#result-list [data-item]")).to_have_count(0)
    page.locator(".empty-add").click()
    page.locator("#manual-line").select_option("1")
    expect(page.locator("#manual-quote")).to_have_text(private_text)
    page.locator("#manual-save").click()
    expect(page.locator("#result-list [data-item]")).to_have_count(1)
    expect(page.locator("#result-list img, #source-lines img")).to_have_count(0)
    page.locator("#english").click()
    expect(page.locator("#source-lines")).to_contain_text("BRIEFLENS-LOCAL-476")
    expect(page.locator("#result-list .manual-card")).to_have_count(1)
    assert page.evaluate("localStorage.length + sessionStorage.length") == 0
    assert page.evaluate("document.cookie") == ""
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not traffic[before_private:], traffic[before_private:]
    page.reload(wait_until="networkidle")
    expect(page.locator("#result-list [data-item]")).to_have_count(9)
    expect(page.locator("#source-lines")).not_to_contain_text("BRIEFLENS-LOCAL-476")
    assert all(method == "GET" and urlsplit(address).hostname == "127.0.0.1" and not body
               for method, address, body in traffic), traffic
    assert not errors, errors
    context.close()
    print(f"{width}x{height} passed: citations, six practice answers, manual recovery in both "
          "languages, duplicates, removal, calendar, keyboard, reload and request checks.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--capture", type=Path, help="Write four original 2x PNGs to this folder.")
    folder = parser.parse_args().capture
    if folder:
        folder.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as runner:
                browser = runner.chromium.launch(channel="chrome", headless=True)
                try:
                    for width in (1440, 390):
                        exercise(browser, f"http://127.0.0.1:{server.server_port}/", width, folder)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    main()
