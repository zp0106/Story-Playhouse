import json, os, subprocess, wave, sys
import numpy as np
import sherpa_onnx as s
d, lines_path, out=sys.argv[1:4]; os.makedirs(out, exist_ok=True)
m=s.OfflineTtsKokoroModelConfig(model=d+'/model.onnx',voices=d+'/voices.bin',tokens=d+'/tokens.txt',lexicon=d+'/lexicon-zh.txt',data_dir=d+'/espeak-ng-data',dict_dir=d+'/dict',lang='zh')
config=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(kokoro=m,num_threads=2,debug=False,provider='cpu'),
 rule_fsts=','.join(d+'/'+x for x in ('date-zh.fst','number-zh.fst','phone-zh.fst') if os.path.isfile(d+'/'+x)),silence_scale=.60)
assert config.validate()
tts=s.OfflineTts(config)
lines=json.load(open(lines_path, encoding='utf-8'))
for page in lines:
 for name,sid in [('a',lines[page]['sid'])]:
  clip=tts.generate(lines[page]['text'],sid=sid,speed=lines[page]['speed'])
  x=np.array(clip.samples,dtype=float);assert len(x)>clip.sample_rate and np.max(np.abs(x))>.03
  x*=min(.76/np.max(np.abs(x)),1.5)
  wav=out+'/character-'+page+'-'+name+'.wav'
  with wave.open(wav,'wb') as w:
   w.setparams((1,2,clip.sample_rate,0,'NONE','not compressed'));w.writeframes((32767*x).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',wav,'-codec:a','libmp3lame','-q:a','5',wav[:-4]+'.mp3'],check=True)
  os.unlink(wav);print(page,name,round(len(x)/clip.sample_rate,2),flush=True)

