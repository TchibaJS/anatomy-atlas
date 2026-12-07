"""Build a portable HTML from the current editable atlas, without geometry loss."""
import argparse
import base64
import gzip
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / 'Current project'
EXPORTS = ROOT / 'Older versions and backups/HTML exports'
TEMPLATE = ROOT / 'Tools and documentation/atlas-template.html'

BOOT = r'''
<script>
(()=>{
 const element=document.getElementById('forma-package');
 const data=JSON.parse(element.textContent);element.remove();
 function bytes(key){
   const encoded=data.assets[key];if(!encoded)return null;
   const result=new Uint8Array(encoded.length*3/4);
   let offset=0;
   for(let i=0;i<encoded.length;i+=1048576){
     const raw=atob(encoded.slice(i,i+1048576));
     for(let j=0;j<raw.length;j++)result[offset++]=raw.charCodeAt(j);
   }
   return result.buffer.slice(0,offset);
 }
 async function assetBytes(key){
   const embedded=bytes(key);if(embedded)return embedded;
   const chunks=Array.from(document.querySelectorAll('script[data-model]')).filter(e=>e.dataset.model===key);
   if(!chunks.length)throw Error('Missing embedded model: '+key);
   if(!globalThis.DecompressionStream)throw Error('This standalone atlas needs a browser with gzip decompression support. Please update the browser.');
   let index=0;
   const stream=new ReadableStream({pull(controller){
     if(index===chunks.length){controller.close();return;}
     const raw=atob(chunks[index++].textContent.trim());
     const out=new Uint8Array(raw.length);
     for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
     controller.enqueue(out);
   }});
   return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 window.FORMA_EMBEDDED={catalog:data.catalog,bytes,assetBytes};
 for(const link of document.querySelectorAll('a[href^="data:text/plain;base64,"]')){
   const raw=atob(link.getAttribute('href').split(',')[1]);
   link.href=URL.createObjectURL(new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:'text/plain;charset=utf-8'}));
 }
 const imports={};
 for(const [name,encoded] of Object.entries(data.modules)){
   const raw=atob(encoded),code=Uint8Array.from(raw,c=>c.charCodeAt(0));
   imports[name]=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 }
 delete data.modules;
 const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports});document.head.appendChild(map);
 const entry=document.createElement('script');entry.type='module';entry.textContent="import 'forma/app.js';";document.body.appendChild(entry);
})();
</script>
</body></html>
'''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--working', action='store_true', help='Rebuild the directly openable working index.html')
    args = parser.parse_args()
    EXPORTS.mkdir(parents=True, exist_ok=True)
    versions = [int(m.group(1)) for folder in (APP, EXPORTS) for p in folder.glob('Anatomy-Atlas-v5.*.html')
                if (m := re.fullmatch(r'Anatomy-Atlas-v5\.(\d+)\.html', p.name))]
    working_file = APP / ('Anatomy project.html' if (APP / 'Anatomy project.html').exists() else 'index.html')
    OUTPUT = working_file if args.working else EXPORTS / f'Anatomy-Atlas-v5.{max(versions, default=1)+1}.html'
    html = TEMPLATE.read_text(encoding='utf-8')
    match = re.search(r'<script[^>]*id="forma-package"[^>]*>(.*?)</script>', html, re.S)
    if not match:
        raise ValueError('Embedded male asset package not found')
    data = json.loads(match[1])
    female = json.loads((APP / 'female-catalog.json').read_text(encoding='utf-8'))
    data['catalog'].extend(female)
    data['modules'] = {}
    for path in (APP / 'forma').rglob('*.js'):
        name = path.relative_to(APP).as_posix()
        code = path.read_text(encoding='utf-8')
        if name == 'forma/assets.js':
            code, count = re.subn(r'export function manifest\(\)\{[^\n]*\}',
                'export function manifest(){return manifestPromise??=Promise.resolve(window.FORMA_EMBEDDED.catalog);}', code)
            if count != 1:
                raise ValueError('Manifest embedding needs updating')
            start = code.index('    const embedded=window.FORMA_EMBEDDED.bytes(entry.url);')
            end = code.index('    const gltf=', start)
            code = code[:start] + '    const data=await window.FORMA_EMBEDDED.assetBytes(entry.url);\n' + code[end:]
        data['modules'][name] = base64.b64encode(code.encode('utf-8')).decode('ascii')
    prefix = html[:match.start()]
    credits_link = '<p><a href="model-credits.html" target="_blank" rel="noopener">Model credits / Crédits des modèles ↗</a></p>'
    about_end = '<div class="dialog-feature">Drag to orbit'
    if prefix.count(about_end) != 1:
        raise ValueError('About panel credit link location not found')
    prefix = prefix.replace(about_end, credits_link + about_end, 1)
    with OUTPUT.open('w', encoding='utf-8', newline='\n') as out:
        out.write(prefix)
        out.write('<script type="application/json" id="forma-package">')
        json.dump(data, out, ensure_ascii=True, separators=(',', ':'))
        out.write('</script>\n')
        for entry in female:
            path = APP / entry['url'].split('?')[0]
            compressed = gzip.compress(path.read_bytes(), compresslevel=6, mtime=0)
            for i in range(0, len(compressed), 786432):
                out.write('<script type="application/octet-stream" data-model="' + entry['url'] + '">')
                out.write(base64.b64encode(compressed[i:i+786432]).decode('ascii'))
                out.write('</script>\n')
            print(f'{path.name}: {path.stat().st_size:,} -> {len(compressed):,} compressed bytes', flush=True)
        out.write(BOOT)
    print(f'Export: {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)', flush=True)


if __name__ == '__main__':
    main()
