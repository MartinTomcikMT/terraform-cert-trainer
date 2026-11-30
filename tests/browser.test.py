"""UI smoke test with intercepted HTTPS requests. Not a real server or SW test.
Run from any directory: python tests/browser.test.py (requires playwright + Chromium).
"""
from pathlib import Path
import mimetypes,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'content.json').read_text())
origin='https://example.com/tct104/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
    ctx=browser.new_context(service_workers='block');page=ctx.new_page();page.set_default_timeout(5000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    def route_handler(route):
        url=route.request.url
        if not url.startswith(origin):return route.abort()
        name=url[len(origin):].split('?')[0] or 'index.html';file=root/name
        if not file.is_file() or file.resolve().parent!=root:return route.fulfill(status=404,body='Not found')
        mime={'.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json'}.get(file.suffix,mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
        return route.fulfill(status=200,content_type=mime,body=file.read_bytes())
    page.route(origin+'**',route_handler)
    page.goto(origin);page.get_by_role('heading',name='Dashboard').wait_for();assert 'v1.0.4' in page.locator('#app-version').inner_text();print('PASS intercepted browser boot')
    def check_no_text():
        assert page.locator('#main input:not([type=radio]):not([type=checkbox]), #main textarea, #main [contenteditable=true]').count()==0
    def start(kind):
        page.get_by_role('button',name='Practice',exact=True).click();page.locator('#type').select_option(kind);page.locator('#count').select_option('5');page.locator('#start').click();page.locator('#check').wait_for();check_no_text()
    def question():
        prompt=page.locator('.prompt').text_content();code=page.locator('pre code').text_content() if page.locator('pre code').count() else None
        return next(q for q in data['questions'] if q['prompt']==prompt and q.get('code')==code)
    for kind in ['single','multiple','boolean','order']:
        start(kind);q=question();check=page.locator('#check');
        if kind!='order':
            assert check.is_disabled(); labels=page.locator('label.opt')
            for k,a in enumerate(q['answer']):
                for label in labels.all():
                    if label.locator('span').text_content()==a:
                        label.click();break
                assert check.is_enabled()==(k==len(q['answer'])-1)
            if kind=='multiple':assert page.locator('input[name=answer]:disabled:not(:checked)').count()==len(q['options'])-len(q['answer'])
        else:
            for i,a in enumerate(q['answer']):
                for j,el in enumerate(page.locator('#ordering .level span').all()):
                    if el.inner_text().split('. ',1)[1]==a:break
                while j>i:page.locator(f'[data-up="{j}"]').click();j-=1
        check.click();page.get_by_text('Correct',exact=True).wait_for();page.locator('#next').wait_for();print('PASS browser',kind,'selection and grading')
    page.get_by_role('button',name='Dashboard',exact=True).click();page.reload();page.get_by_role('heading',name='Dashboard').wait_for();assert page.get_by_text('100 %',exact=True).count()>0;print('PASS IndexedDB persists 4 correct answers across reload (intercepted origin)')
    page.get_by_role('button',name='Learning Path',exact=True).click();page.locator('[data-l="1a"]').click();page.locator('#start').click();
    for i in range(15):
        check_no_text();page.locator('#check').wait_for();q=question()
        for a in q['answer']:
            for label in page.locator('label.opt').all():
                if label.locator('span').text_content()==a:label.click();break
        page.locator('#check').click();page.locator('#next').wait_for();page.locator('#next').click()
    page.get_by_text('Level completed!',exact=True).wait_for();print('PASS full 15-question learning round and level completion');assert not errors,errors
    browser.close()
