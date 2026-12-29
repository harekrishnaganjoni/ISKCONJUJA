"""Draws a quote picture (1080x1350) for the ISKCON Juja posts.
Usage: make_picture.py quotes.json outdir fontdir   (quotes.json: [{name, quote_text, source}])
Logo top right, handle bottom right, Srila Prabhupada's full photo bottom left; the text wraps around him."""
import json,sys,html,base64,subprocess,os,tempfile
from PIL import Image
qs=json.load(open(sys.argv[1]));out=sys.argv[2];fd=sys.argv[3];here=os.path.dirname(os.path.abspath(__file__))
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
face=lambda n,f:f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b(os.path.join(fd,f))})}}"
logo=b(os.path.join(here,'logo.png'));sp=b(os.path.join(here,'prabhupada.png'))
alpha=Image.open(os.path.join(here,'prabhupada.png')).convert('RGBA').getchannel('A')
PAD,TOP,H,W=84,80,1350,1080
for q in qs:
    w=680 if len(q['quote_text'])<=130 else 610 if len(q['quote_text'])<=220 else 540
    h=round(w*alpha.height/alpha.width);a=alpha.resize((w,h));top=H-h
    # the text starts to the right of his outline; the edge only moves outwards, so the lines stay easy to follow
    left=-10;rows=[];m=0
    for y in range(0,h,12):
        bb=a.crop((0,y,w,min(h,y+12))).point(lambda v:255 if v>60 else 0).getbbox()
        if bb: m=max(m,left+bb[2]+34); rows.append((m,top+y))
    pts=[(PAD,rows[0][1]-24),(rows[0][0],rows[0][1]-24)]+rows+[(rows[-1][0],H),(PAD,H)]
    poly=','.join(f"{x-PAD}px {y-TOP}px" for x,y in pts)
    doc=f"""<meta charset=utf-8><style>{face('G','eb-garamond-latin-500-normal.woff2')}{face('L','lato-latin-400-normal.woff2')}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;background:#fbf1d6;color:#5a0016;position:relative}}
#t{{position:absolute;left:{PAD}px;top:{TOP}px;width:{W-2*PAD}px;height:{H-TOP}px}}
#g{{float:right;width:190px;height:170px}}#f{{float:left;width:{w}px;height:100%;shape-outside:polygon({poly})}}
#q{{font-family:G,serif;line-height:1.2}}#s{{font:29px/1.4 L,sans-serif;color:#6b4a3a;margin-top:30px}}
.p{{position:absolute;left:{left}px;top:{top}px;width:{w}px}}.l{{position:absolute;right:{PAD}px;top:{TOP}px;height:150px;mix-blend-mode:multiply}}
.h{{position:absolute;right:{PAD}px;bottom:64px;font:30px L,sans-serif;color:#6b4a3a}}</style>
<img class=p src="data:image/png;base64,{sp}"><img class=l src="data:image/png;base64,{logo}"><span class=h>@iskconjuja.ke</span>
<div id=t><div id=g></div><div id=f></div><p id=q>\u201c{html.escape(q['quote_text']).replace('-','\u2011')}\u201d</p><p id=s>{html.escape(q['source'])}</p></div>
<script>const R={json.dumps(rows)};document.fonts.ready.then(()=>{{let z=112,t=document.getElementById('q'),s=document.getElementById('s'),end;
s.style.cssText='position:absolute;margin:0';
do{{t.style.fontSize=z+'px';z-=1;const r=document.createRange();r.selectNodeContents(t);const b=Math.max(...[...r.getClientRects()].map(c=>c.bottom))+22;
let x={PAD};for(let i=0;i<3;i++){{s.style.left=(x-{PAD})+'px';s.style.width=({W}-{PAD}-x)+'px';s.style.top=(b-{TOP})+'px';const e=b+s.offsetHeight;x=Math.max({PAD},...R.filter(p=>p[1]<e+16&&p[1]>-1).map(p=>p[0]))}}
end=b+s.offsetHeight}}while(z>40&&end>{H-140})}})</script>"""
    p=os.path.join(tempfile.mkdtemp(),'q.html');open(p,'w').write(doc)
    subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars',f'--window-size={W},{H}','--virtual-time-budget=3000','--screenshot='+os.path.join(out,q['name']+'.png'),'file://'+p],check=True,stderr=subprocess.DEVNULL,timeout=50)
