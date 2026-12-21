"""Build the original music clips (NumPy + FFmpeg). No third-party samples."""
import math, pathlib, subprocess, sys, tempfile, wave
import numpy as np
R=32000
dest=pathlib.Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
def tone(buf,at,midi,dur,amp,partials):
 start=round(at*R);n=min(round(dur*R),len(buf)-start)
 if n<=0:return
 t=np.arange(n)/R;w=math.tau*440*2**((midi-69)/12)*t
 envelope=np.minimum(1,t/.009)*np.minimum(1,(dur-t)/.08)
 buf[start:start+n]+=amp*envelope*sum(a*np.sin(w*k)*np.exp(-t*decay) for k,a,decay in partials)
def save(name,x):
 p=float(np.max(np.abs(x)));assert p<.92,(name,p)
 with tempfile.TemporaryDirectory() as d:
  wav=pathlib.Path(d)/'a.wav'
  with wave.open(str(wav),'wb') as w:
   w.setparams((1,2,R,0,'NONE','not compressed'));w.writeframes((32767*x).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-c:a','libmp3lame','-q:a','5',str(dest/(name+'.mp3'))],check=True)
chords=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
bg=np.zeros(round(R*16.8))
mel=[[67,None,64,None,67],[69,None,64,None,60],[65,None,69,None,67],[62,None,59,None,60]]
for i,c in enumerate(chords):
 base=i*4.2
 for j,n in enumerate(mel[i]):
  if n is not None:tone(bg,base+j*.83+.11,n,1.32,.115,[(1,1,1.25),(2,.21,2.6),(3,.065,4)])
 tone(bg,base+.18,c[0]-12,2.25,.08,[(1,1,.89),(2,.12,2)])
 tone(bg,base+2.14,c[1]-12,1.73,.055,[(1,1,1)])
bg*=np.minimum(1,np.arange(len(bg))/(R*.1))*np.minimum(1,(len(bg)-np.arange(len(bg)))/(R*.54))
save('bg',bg)
rain_rng=np.random.default_rng(8006)
for mask in range(16):
 length=8.48;buf=np.zeros(round(R*length));combo=mask&7==7
 rain=rain_rng.normal(0,1,len(buf));rain=np.convolve(rain,np.ones(6)/6,mode='same')*.012
 for bar,chord in enumerate(chords):
  b=bar*2.12
  if mask&1:
   for k,t in enumerate([0,4,8,12]):tone(buf,b+t*.1325,chord[[0,2,1,2][k]],.42,.26,[(1,1,4.1),(2,.18,8),(2.64,.10,17)])
  if mask&2:
   for t in ([1,5,9,14] if combo and bar==2 else [0,7,12]):tone(buf,b+t*.1325,42,.205,.14,[(1,1,13),(1.73,.32,20)])
  if mask&4:
   for t in ([2,6,10,14] if combo else [1,9]):tone(buf,b+t*.1325,chord[[0,1,2,1][t//4]]+12,.46,.17,[(1,1,4.8),(2,.10,12)])
  if mask&8:
   for t in ([0,13] if bar==2 else [1,8]):tone(buf,b+t*.1325,47,.36,.119,[(1,1,9),(2.37,.4,14),(4.08,.2,24)])
 buf=(buf+rain)*np.minimum(1,np.arange(len(buf))/(R*.01))*np.minimum(1,(len(buf)-np.arange(len(buf)))/(R*.065))
 save('band-'+str(mask),buf)
print('Rendered 17 validated tracks (one theme, 16 different rain combinations)')
