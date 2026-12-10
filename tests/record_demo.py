"""Record the actual reader and export an English-captioned MP4 and transcript."""

import argparse
import subprocess
import sys
import time
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

import imageio_ffmpeg
from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
from browser_acceptance import FIXTURES, ROOT, QuietHandler


def capture(browser, url, scratch):
    context = browser.new_context(viewport={"width": 1280, "height": 720},
                                  record_video_dir=str(scratch), record_video_size={"width": 1280, "height": 720})
    origin = time.perf_counter()
    page = context.new_page()
    video = page.video
    page.goto(url, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    cues = []

    def explain(text, seconds):
        cues.append((time.perf_counter() - origin, text))
        page.wait_for_timeout(seconds * 1000)

    explain("How do you know what the teacher actually asked for?", 3.8)
    page.locator('#summary [data-kind="deadline"]').click()
    page.locator('[data-item="13-deadline"]').click()
    page.locator("#workspace").evaluate("el => el.scrollIntoView({block:'start'})")
    explain("Select a deadline. Line 13 points to the exact words in the brief.", 4.7)
    with page.expect_download() as downloaded:
        page.locator("#calendar").click()
    assert downloaded.value.suggested_filename == "brieflens-due-dates.ics"
    explain("The numeric date has two readings. Only two clear dates are exported.", 4.9)
    page.locator("#practice-open").click()
    page.locator('#practice-options input[value="8"]').check()
    page.locator("#practice-check").click()
    explain("In practice, a wrong choice gives a hint. The learner can read again.", 4.8)
    page.locator('#practice-options input[value="7"]').check()
    page.locator("#practice-check").click()
    explain("Line 7 names the two crossings. Line 11 only tells us when the sketch is due.", 5.0)
    page.keyboard.press("Escape")
    page.locator("#edit-open").click()
    page.locator("#brief-input").fill("\n".join(FIXTURES[0]["lines"]))
    explain("Now try a different brief. Its second line asks students to bring a model.", 4.8)
    page.locator("#apply").click()
    page.locator("#workspace").evaluate("el => el.scrollIntoView({block:'start'})")
    explain("The automatic checklist misses this instruction. The source still contains it.", 4.8)
    page.locator("#manual-open").click()
    page.locator("#manual-line").select_option("2")
    explain("Choose Add a line, select the teacher’s wording, and label it as a deliverable.", 5.6)
    page.locator("#manual-save").click()
    page.locator('[data-item="2-deliverable"]').click()
    page.locator("#workspace").evaluate("el => el.scrollIntoView({block:'start'})")
    explain("The new item is labelled Added by you and links back to line 2.", 4.8)
    page.locator("#chinese").click()
    page.locator("#workspace").evaluate("el => el.scrollIntoView({block:'start'})")
    explain("Interface labels can change language. A pasted brief keeps its original words.", 5.0)
    end = time.perf_counter() - origin
    context.close()
    return Path(video.path()), cues, end


def timestamp(seconds, srt):
    resolution = 1000 if srt else 100
    units = round(seconds * resolution)
    hours, remainder = divmod(units, 3600 * resolution)
    minutes, remainder = divmod(remainder, 60 * resolution)
    seconds, fraction = divmod(remainder, resolution)
    return (f"{hours:02}:{minutes:02}:{seconds:02},{fraction:03}" if srt else
            f"{hours}:{minutes:02}:{seconds:02}.{fraction:02}")


def export(raw, cues, end, scratch, out):
    start = cues[0][0]
    subtitles = []
    ass = [
        "[Script Info]", "ScriptType: v4.00+", "PlayResX: 1280", "PlayResY: 800",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Captions,Arial,29,&H00FAFFF9,&H00FAFFF9,&H001D2924,&H001D2924,0,0,0,0,100,100,0,0,1,0,0,2,36,36,22,1",
        "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    for index, (offset, text) in enumerate(cues):
        until = cues[index + 1][0] if index + 1 < len(cues) else end
        first, last = offset - start, until - start
        subtitles.append(f"{index + 1}\n{timestamp(first, True)} --> {timestamp(last, True)}\n{text}\n")
        ass.append(f"Dialogue: 0,{timestamp(first, False)},{timestamp(last, False)},Captions,,0,0,0,,{text}")
    (scratch / "demo.ass").write_text("\n".join(ass), encoding="utf-8")
    (out / "brieflens-demo.srt").write_text("\n".join(subtitles), encoding="utf-8")
    subprocess.run([
        imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-ss", f"{start:.3f}", "-i", str(raw),
        "-t", f"{end-start:.3f}", "-an", "-vf", "pad=1280:800:0:0:color=0x1d2924,ass=demo.ass",
        "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(out / "brieflens-demo.mp4"),
    ], check=True, cwd=scratch)
    print(f"{end-start:.1f} seconds, 1280x800, {len(cues)} English caption cues")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    out = parser.parse_args().output.resolve()
    out.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp, ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)
    ) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as runner:
                browser = runner.chromium.launch(channel="chrome", headless=True)
                try:
                    raw, cues, end = capture(browser, f"http://127.0.0.1:{server.server_port}/", Path(temp))
                finally:
                    browser.close()
            export(raw, cues, end, Path(temp), out)
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    main()
