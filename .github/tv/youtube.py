"""Sync only the Academy channel's allowlisted public series feeds."""
import uuid,json, re, subprocess, sys, unicodedata
from datetime import datetime,timezone
from pathlib import Path
from xml.etree import ElementTree as ET

CHANNEL='UCpVpljgQiR-EnJkC1rtDy8Q'
SOURCES=json.loads(Path(__file__).with_name('kaynaklar.json').read_text())
def entries(raw,playlist,series):
 root=ET.fromstring(raw)
 if root.findtext('{*}playlistId')!=playlist or root.findtext('{*}channelId')!=CHANNEL:
  raise ValueError('Unexpected feed')
 for el in root.findall('{*}entry'):
  vid=el.findtext('{*}videoId','')
  # Withdrawn upload of Galileo 01. YouTube still returns it alongside its replacement.
  if vid=='O0MwqUs6vHM':continue
  title=' '.join(el.findtext('{*}title','').split())
  clean=re.sub('[^a-z]','',unicodedata.normalize('NFKD',title).lower())
  if (el.findtext('{*}channelId')!=CHANNEL or not re.fullmatch('[a-zA-Z0-9_-]{11}',vid)
      or not title or ('anotherroom' in clean or 'anotheroom' in clean) or title.lower() in ('private video','deleted video')):continue
  published=datetime.fromisoformat(el.findtext('{*}published').replace('Z','+00:00'))
  if published>datetime.now(timezone.utc):continue
  yield dict(id=vid,title=title[:200],series=series,published=published.isoformat(),playlist=playlist)
def covers(items,folder):
 # A failed thumbnail must not prevent publication of the episode.
 folder.mkdir(exist_ok=True)
 for item in items:
  vid=item['id']
  if not re.fullmatch(r'[a-zA-Z0-9_-]{11}',vid):continue
  dest=folder/(vid+'.jpg')
  if dest.is_file():continue
  try:
   data=subprocess.check_output(['curl','-fsS','--max-time','10','--max-filesize','2000000',
    'https://i.ytimg.com/vi/'+vid+'/hqdefault.jpg'])
   if data.startswith(bytes.fromhex('ffd8ff')) and data.endswith(bytes.fromhex('ffd9')):
    dest.write_bytes(data)
   else:print('::warning::Invalid cover '+vid)
  except subprocess.CalledProcessError:print('::warning::Cover unavailable '+vid)
def sync(base,out,fixtures=None):
 data=json.loads(base.read_text().split('=',1)[1].rstrip(';\n'))
 if set(data)!=set(SOURCES):raise ValueError('Check series mapping')
 seen={v['id'] for g in data.values() for v in g}
 items=json.loads(out.read_text()) if out.exists() else []
 seen.update(v['id'] for v in items)
 fresh=[]; failed=[]
 for name,lists in SOURCES.items():
  for pl in lists:
   try:
    raw=(fixtures/(pl+'.xml')).read_bytes() if fixtures else subprocess.check_output(
     ['curl','-fsSL','--retry','2','--max-time','20','https://www.youtube.com/feeds/videos.xml?playlist_id='+pl])
    rows=list(entries(raw,pl,name))
    if not rows:raise ValueError('Empty list')
   except Exception as exc:
    print(pl,type(exc).__name__);failed.append(pl);continue
   for row in rows:
    if row['id'] in seen:continue
    seen.add(row['id']);fresh.append(row)
 if len(failed)==sum(map(len,SOURCES.values())):raise RuntimeError('All feeds unavailable')
 now=datetime.now(timezone.utc).isoformat()
 items.extend(dict(v,added=now,contentId="up-"+uuid.uuid4().hex) for v in sorted(fresh,key=lambda v:v['published']))
 out.write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n')
 if not fixtures:covers(items,out.parent/'kapaklar')
 print('Added',len(fresh),'Total',len(items),'Failed feeds',len(failed))
 if failed:print('::warning::Unavailable playlists '+','.join(failed))
if __name__=='__main__':
 sync(Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3]) if len(sys.argv)>3 else None)
