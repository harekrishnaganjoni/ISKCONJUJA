"""Draws a quote picture (1080x1350) for the ISKCON Juja posts.
Usage: make_picture.py quotes.json outdir fontdir   (quotes.json: [{name, quote_text, source, note}]; note is a small line above the handle)
Logo top right, handle bottom right, Srila Prabhupada's full photo bottom left; the text wraps around him."""
import io,json,re,sys,html,base64,subprocess,os,tempfile
from PIL import Image
qs=json.load(open(sys.argv[1]));out=sys.argv[2];fd=sys.argv[3];here=os.path.dirname(os.path.abspath(__file__))
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
face=lambda n,f:f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b(os.path.join(fd,f))})}}"
logo=b(os.path.join(here,'logo.png'));sp=b(os.path.join(here,'prabhupada.png'))
alpha=Image.open(os.path.join(here,'prabhupada.png')).convert('RGBA').getchannel('A')
# background, quote, small text (used when there is no photo; the logo always keeps its own colour); the first is for the leading picture, the next ones follow in order
LOOKS=[('#fbf1d6','#5a0016','#6b4a3a'),('#d3e6ef','#12304a','#38536a'),('#f3e3c0','#5a0016','#643018'),('#e4ecd8','#23401f','#46583f')]
# the same logo in its own colour on a transparent ground, for the photos
g=Image.open(os.path.join(here,'logo.png')).convert('RGB');red=min(g.getcolors(1<<20),key=lambda c:(-c[0] if sum(c[1])<500 else 1))[1]
cut=Image.new('RGBA',g.size,red);cut.putalpha(g.getchannel('B').point(lambda v:max(0,min(255,round((255-v)*255/(255-red[2]))))))
f=io.BytesIO();cut.save(f,'PNG');clear=base64.b64encode(f.getvalue()).decode()
PAD,TOP,H,W=84,80,1350,1080
def shot(doc,name):
    p=os.path.join(tempfile.mkdtemp(),'q.html');open(p,'w').write(doc)
    subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars',f'--window-size={W},{H}','--virtual-time-budget=3000','--screenshot='+os.path.join(out,name+'.png'),'file://'+p],check=True,stderr=subprocess.DEVNULL,timeout=50)
for n,q in enumerate(qs):
    bg,ink,soft=LOOKS[n%len(LOOKS)]
    if q.get('photo'):
        # a photo fills the picture; the text flows around Srila Prabhupada (left) and the photo's main image (right, "keep" in photos.json)
        keep=json.load(open(os.path.join(here,'photos','photos.json'),encoding='utf-8'))[q['photo']]['keep']
        tab=n==len(qs)-1;side,deep=(206,194) if tab else (190,170)  # only the last picture has the logo on a cream tab
        w=430;h=round(w*alpha.height/alpha.width);LW=390;RW=W-2*PAD-LW;X=PAD+LW;m=0;edge=[]
        al=alpha.resize((w,h))
        for y in range(0,h,12):
            bb=al.crop((0,y,w,min(h,y+12))).point(lambda v:255 if v>60 else 0).getbbox()
            if bb: m=max(m,bb[2]+24); edge.append((min(m-PAD,LW),H-h+y-TOP))
        lpoly=[(0,edge[0][1]-28),(edge[0][0],edge[0][1]-28)]+edge+[(edge[-1][0],H-TOP),(0,H-TOP)]
        px=lambda x:max(0,min(RW,x-X))
        rpoly=[(W-PAD-side-X,0),(RW,0),(RW,keep[-1][1]-TOP)]+[(px(x-30),y-TOP) for x,y in reversed(keep)]+[(px(keep[0][0]-30) if keep[0][0] else 0,keep[0][1]-26-TOP),(RW-1,keep[0][1]-26-TOP),(RW-1,deep),(W-PAD-side-X,deep)]
        if not keep[0][0]: lpoly=[(0,keep[0][1]-26-TOP),(LW,keep[0][1]-26-TOP),(LW,H-TOP),(0,H-TOP)]
        poly=lambda ps:','.join(f"{x}px {y}px" for x,y in ps)
        doc=f"""<meta charset=utf-8><style>{face('G','eb-garamond-latin-500-normal.woff2')}{face('L','lato-latin-400-normal.woff2')}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;position:relative;color:#fff;text-shadow:0 2px 6px #000b,0 0 22px #000c;
background:linear-gradient(#071a2ee0,#071a2ec0 40%,#071a2e60 60%,#071a2e00 78%,#071a2e00 88%,#071a2eb0),linear-gradient(90deg,#071a2ea0,#071a2e60 35%,#071a2e00 60%),url(data:image/jpeg;base64,{b(os.path.join(here,'photos',q['photo']))}) center/cover}}
#t{{position:absolute;left:{PAD}px;top:{TOP}px;width:{W-2*PAD}px;height:{H-TOP}px}}#f{{float:left;width:{LW}px;height:100%;shape-outside:polygon({poly(lpoly)})}}#g{{float:right;width:{RW}px;height:100%;shape-outside:polygon({poly(rpoly)})}}
#q{{font-family:G,serif;line-height:1.18}}#s{{font:29px/1.4 L,sans-serif;margin-top:20px}}
.l{{position:absolute;right:{PAD}px;top:{TOP}px;height:150px}}.tab{{position:absolute;right:{PAD-26}px;top:0;width:{round(150*g.width/g.height)+52}px;height:{TOP+176}px;background:#fbf1d6;border-radius:0 0 22px 22px;box-shadow:0 0 22px #0007}}.h{{position:absolute;right:{PAD}px;bottom:56px;font:30px L,sans-serif}}
.p{{position:absolute;left:-6px;bottom:0;width:{w}px;filter:drop-shadow(0 0 22px #0009)}}</style><img class=p src="data:image/png;base64,{sp}">
{'<div class=tab></div>' if tab else ''}<img class=l src="data:image/png;base64,{clear}"><span class=h>@iskconjuja.ke</span>
<div id=t><div id=f></div><div id=g></div><p id=q>\u201c{html.escape(q['quote_text']).replace('-','\u2011')}\u201d</p><p id=s>{re.sub(r'(\d+) (\w+) (\d{4})$','\\1\u00a0\\2\u00a0\\3',html.escape(q['source'])).replace('-','\u2011')}</p></div>
<script>document.fonts.ready.then(()=>{{let z=112,t=document.getElementById('q'),s=document.getElementById('s'),end;
do{{t.style.fontSize=z+'px';z-=1;const r=document.createRange();r.selectNodeContents(s);const c=[...r.getClientRects()],y=[...new Set(c.map(e=>Math.round(e.top)))],x=c.map(e=>e.left);
// the source must stay together: at most 4 lines, right below each other and starting at about the same place
end=Math.max(...c.map(e=>e.bottom));if(y.length>4||y.at(-1)-y[0]>42*(y.length-1)||Math.max(...x)-Math.min(...x)>70)end=9999}}while(z>40&&end>{H-150})}})</script>"""
        shot(doc,q['name']);continue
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
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;background:{bg};color:{ink};position:relative}}
#t{{position:absolute;left:{PAD}px;top:{TOP}px;width:{W-2*PAD}px;height:{H-TOP}px}}
#g{{float:right;width:190px;height:170px}}#f{{float:left;width:{w}px;height:100%;shape-outside:polygon({poly})}}
#q{{font-family:G,serif;line-height:1.2}}#s{{font:29px/1.4 L,sans-serif;color:{soft};margin-top:30px}}
.p{{position:absolute;left:{left}px;top:{top}px;width:{w}px}}.l{{position:absolute;right:{PAD}px;top:{TOP}px;height:150px;mix-blend-mode:multiply}}
.h{{position:absolute;right:{PAD}px;bottom:64px;font:30px/1.5 L,sans-serif;color:{soft};text-align:right}}.h b{{font-weight:400;color:{ink}}}</style>
<img class=p src="data:image/png;base64,{sp}"><img class=l src="data:image/png;base64,{logo}"><span class=h>{'<b>'+html.escape(q['note'])+' \u2192</b><br>' if q.get('note') else ''}@iskconjuja.ke</span>
<div id=t><div id=g></div><div id=f></div><p id=q>\u201c{html.escape(q['quote_text']).replace('-','\u2011')}\u201d</p><p id=s>{html.escape(q['source'])}</p></div>
<script>const R={json.dumps(rows)};document.fonts.ready.then(()=>{{let z=112,t=document.getElementById('q'),s=document.getElementById('s'),end;
s.style.cssText='position:absolute;margin:0';
do{{t.style.fontSize=z+'px';z-=1;const r=document.createRange();r.selectNodeContents(t);const b=Math.max(...[...r.getClientRects()].map(c=>c.bottom))+22;
let x={PAD};for(let i=0;i<3;i++){{s.style.left=(x-{PAD})+'px';s.style.width=({W}-{PAD}-x)+'px';s.style.top=(b-{TOP})+'px';const e=b+s.offsetHeight;x=Math.max({PAD},...R.filter(p=>p[1]<e+16&&p[1]>-1).map(p=>p[0]))}}
end=b+s.offsetHeight}}while(z>40&&end>{H-(190 if q.get('note') else 140)})}})</script>"""
    shot(doc,q['name'])
