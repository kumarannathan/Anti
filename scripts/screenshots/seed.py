import json, sys, time
n=[0]
def i():
    n[0]+=1; return 'd%04d'%n[0]
ts=int(time.time()*1000)
import base64,os
from urllib.parse import urlparse
FAV=os.environ.get('ANTI_FAV_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)),'fav'))
def t(url,title):
    d={'type':'tab','id':i(),'url':url,'title':title,'ts':ts}
    p=os.path.join(FAV,urlparse(url).netloc+'.ico')
    if os.path.exists(p):
        b=open(p,'rb').read(); mt='image/png' if b[:4]==b'\x89PNG' else 'image/x-icon'
        d['favicon']='data:%s;base64,%s'%(mt,base64.b64encode(b).decode()); d['faviconSrc']='seed:'+url
    return d
def f(name,kids,color=None,collapsed=False):
    d={'type':'folder','id':i(),'name':name,'children':kids,'collapsed':collapsed}
    if color: d['color']=color
    return d
favs=[t('https://www.wikipedia.org/','Wikipedia'),t('https://github.com/','GitHub'),t('https://developer.mozilla.org/','MDN Web Docs'),
      t('https://news.ycombinator.com/','Hacker News'),t('https://www.figma.com/','Figma'),t('https://linear.app/','Linear')]
art=t('https://en.wikipedia.org/wiki/Web_browser','Web browser - Wikipedia')
mdn=t('https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout','CSS grid layout - MDN')
pinned=[f('Reading',[art,t('https://en.wikipedia.org/wiki/Typography','Typography - Wikipedia'),t('https://en.wikipedia.org/wiki/Hypertext','Hypertext - Wikipedia')]),
        f('Build',[mdn,t('https://www.electronjs.org/docs/latest/','Electron Documentation'),t('https://vitejs.dev/guide/','Getting Started | Vite')]),
        f('Trips',[t('https://www.openstreetmap.org/','OpenStreetMap')],collapsed=True)]
today=[t('https://en.wikipedia.org/wiki/Sidebar_(computing)','Sidebar (computing) - Wikipedia'),t('https://www.rfc-editor.org/rfc/rfc9110','RFC 9110: HTTP Semantics'),t('https://en.wikipedia.org/wiki/Chromium_(web_browser)','Chromium (web browser) - Wikipedia')]
def space(name,icon,accent,sb,fv,pn,td,last):
    return {'id':i(),'name':name,'icon':icon,'accent':accent,'sidebar':sb,'profileId':'default','favorites':fv,'pinned':pn,'unpinned':td,'lastTabId':last}
mode=sys.argv[1] if len(sys.argv)>1 else 'main'
sp1=space('Personal','\U0001F3E0','#8e8ef0',{'color':'#1b1b1f','gradient':True,'color2':'#2a2440','angle':160},favs,pinned,today,art['id'])
w1=t('https://en.wikipedia.org/wiki/Bauhaus','Bauhaus - Wikipedia'); w2=t('https://en.wikipedia.org/wiki/Swiss_Style_(design)','International Typographic Style')
sp2=space('Work','✦','#b0703c',{'color':'#efe6d8','gradient':True,'color2':'#e2d2bb','angle':160},[t('https://github.com/','GitHub'),t('https://linear.app/','Linear'),t('https://www.figma.com/','Figma')],
          [f('Research',[w1,w2])],[t('https://en.wikipedia.org/wiki/Grid_(graphic_design)','Grid (graphic design) - Wikipedia')],w1['id'])
splits=[]
if mode=='split': splits=[{'id':'s1','root':{'dir':'row','ratio':0.5,'a':{'tab':art['id']},'b':{'tab':mdn['id']}}}]
st={'version':1,'onboarded':True,'activeSpaceId':(sp2 if mode=='work' else sp1)['id'],'profiles':[{'id':'default','name':'Default'}],
    'spaces':[sp1,sp2],'splits':splits,'archive':[],
    'settings':{'sidebarWidth':280,'autoArchiveHours':12,'miniPlayer':True,'searchEngine':{'name':'DuckDuckGo','template':'https://duckduckgo.com/?q=%s'},'homepage':'https://duckduckgo.com'}}
json.dump(st,open(sys.argv[2],'w'))
