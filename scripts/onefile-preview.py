# Packs an Expo web export into one HTML file that opens from disk. python3 onefile.py dist-web out.html
import sys,os,re,base64,io,json,glob
from PIL import Image
root,out=sys.argv[1],sys.argv[2]
mime={'.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.ico':'image/x-icon'}
def data_uri(path):
    p=os.path.join(root,path.lstrip('/')); ext=os.path.splitext(p)[1]
    b=open(p,'rb').read()
    if ext=='.jpg':
        im=Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((720,720)); o=io.BytesIO(); im.save(o,'JPEG',quality=68,optimize=True); b=o.getvalue()
    return 'data:%s;base64,%s'%(mime[ext],base64.b64encode(b).decode())
cache={}
def fix(js):
    def rep(m):
        p=m.group(1)
        if p not in cache: cache[p]=data_uri(p)
        return '"'+cache[p]+'"'
    return re.sub(r'"(/assets/[^"]+)"',rep,js)
html=open(os.path.join(root,'index.html')).read()
main=re.findall(r'<script src="([^"]+)" defer></script>',html)
html=re.sub(r'<script src="[^"]+" defer></script>','',html).replace('<link rel="icon" href="/favicon.ico"/>','')
chunks={}
for f in glob.glob(os.path.join(root,'_expo/static/js/web/*.js')):
    rel='/'+os.path.relpath(f,root)
    if rel not in main: chunks[rel]=fix(open(f).read())
shim='''<script>
(function(){
  // Opened from a file: keep navigation in memory and serve the app's own pieces from this page.
  var H=history, ps=H.pushState.bind(H), rs=H.replaceState.bind(H);
  H.pushState=function(s,t){ try{ps(s,t)}catch(e){} };
  H.replaceState=function(s,t){ try{rs(s,t)}catch(e){} };
  var C=JSON.parse(document.getElementById('chunks').textContent), made={};
  var d=Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,'src');
  Object.defineProperty(HTMLScriptElement.prototype,'src',{get:function(){return d.get.call(this)},set:function(v){
    var k=Object.keys(C).find(function(p){return String(v).indexOf(p)>=0});
    if(k){ made[k]=made[k]||URL.createObjectURL(new Blob([C[k]],{type:'text/javascript'})); v=made[k]; }
    d.set.call(this,v);
  }});
})();
</script>'''
body='<script id="chunks" type="application/json">'+json.dumps(chunks).replace('</','<\\/')+'</script>'+shim
for m in main: body+='<script>'+fix(open(os.path.join(root,m.lstrip('/'))).read()).replace('</script','<\\/script')+'</script>'
html=html.replace('</body>',body+'</body>')
open(out,'w').write(html); print(out, round(os.path.getsize(out)/1e6,1),'MB', len(cache),'assets')
