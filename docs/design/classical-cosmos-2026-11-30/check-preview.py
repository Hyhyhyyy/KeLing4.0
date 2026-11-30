"""Check only the standalone design reader in an isolated headless Chrome.
Requires the existing Python websockets package; no application/API access.
"""
import asyncio
import base64
import json
from pathlib import Path
import subprocess
import time
import urllib.request
import websockets

HERE = Path(__file__).resolve().parent
PROFILE = HERE.parents[2] / '.cache' / 'classical-cosmos-reader-check'
BROWSER = Path('C:/Program Files/Google/Chrome/Application/chrome.exe')


async def main():
    PROFILE.mkdir(parents=True, exist_ok=True)
    port_file = PROFILE / 'DevToolsActivePort'
    # A fresh profile subdirectory avoids stale debug-port data, without deleting files.
    profile = PROFILE / str(time.time_ns())
    profile.mkdir()
    process = subprocess.Popen([str(BROWSER), '--headless=new', '--disable-gpu', '--no-first-run',
                                '--no-default-browser-check', '--remote-debugging-port=0',
                                '--user-data-dir=' + str(profile), 'about:blank'],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                               creationflags=subprocess.CREATE_NO_WINDOW)
    try:
        port_file = profile / 'DevToolsActivePort'
        for _ in range(100):
            if port_file.exists():
                break
            await asyncio.sleep(.1)
        port = port_file.read_text().splitlines()[0]
        with urllib.request.urlopen('http://127.0.0.1:' + port + '/json') as result:
            target = next(x for x in json.load(result) if x['type'] == 'page')
        async with websockets.connect(target['webSocketDebuggerUrl'], max_size=20_000_000) as ws:
            request_id = 0

            async def call(method, params=None):
                nonlocal request_id
                request_id += 1
                wanted = request_id
                await ws.send(json.dumps(dict(id=wanted, method=method, params=params or {})))
                while True:
                    response = json.loads(await ws.recv())
                    if response.get('id') == wanted:
                        if 'error' in response:
                            raise RuntimeError(response['error'])
                        return response.get('result', {})

            async def evaluate(expression):
                result = await call('Runtime.evaluate', dict(expression=expression, returnByValue=True, awaitPromise=True))
                if 'exceptionDetails' in result:
                    raise RuntimeError(result['exceptionDetails'])
                return result['result'].get('value')

            await call('Page.enable')
            await call('Page.navigate', dict(url=(HERE / '设计预览.html').as_uri()))
            for _ in range(60):
                if await evaluate("document.readyState==='complete' && !!document.getElementById('doc4')"):
                    break
                await asyncio.sleep(.1)
            await evaluate('document.fonts.ready.then(()=>true)')
            checks = []
            for label, width, height in [('wide', 1440, 1100), ('mobile', 390, 1000)]:
                await call('Emulation.setDeviceMetricsOverride', dict(width=width, height=height,
                           deviceScaleFactor=1, mobile=label == 'mobile'))
                await evaluate('window.scrollTo(0,0)')
                await asyncio.sleep(.2)
                metrics = await evaluate("({width:innerWidth,body:document.body.scrollWidth,root:document.documentElement.scrollWidth,sourceSections:document.querySelectorAll('.document').length})")
                assert metrics['width'] == width, metrics
                assert metrics['root'] <= width, metrics
                shot = await call('Page.captureScreenshot', dict(format='png', captureBeyondViewport=False))
                (HERE / ('preview-' + label + '.png')).write_bytes(base64.b64decode(shot['data']))
                await evaluate("document.getElementById('light').click()")
                assert '还没有主题星球' in await evaluate("document.getElementById('example').textContent")
                assert await evaluate("document.getElementById('light').getAttribute('aria-pressed')") == 'true'
                await evaluate("document.getElementById('standard').click()")
                assert '第一处目的地' in await evaluate("document.getElementById('example').textContent")
                checks.append(dict(view=label, metrics=metrics, tone_switch=True))
            links_ok = await evaluate("Array.from(document.querySelectorAll('a[href^=\"#doc\"]')).every(a=>!!document.querySelector(a.getAttribute('href')))")
            assert links_ok
            report = dict(scope='独立设计阅读页，非应用界面验证', checks=checks,
                          document_links_resolved=links_ok, application_tested=False)
            (HERE / 'preview-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
            print(json.dumps(report, ensure_ascii=False))
            try:
                await call('Browser.close')
            except websockets.ConnectionClosed:
                pass
    finally:
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.terminate()


asyncio.run(main())
