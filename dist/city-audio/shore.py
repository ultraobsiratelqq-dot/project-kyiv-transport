"""Generate two original, loopable sound textures without field recordings."""
import wave
from pathlib import Path
import numpy as np
rng=np.random.default_rng(59)
rate=22050
t=np.arange(12*rate)/rate
def noise(low,high):
 f=np.fft.rfftfreq(len(t),1/rate)
 a=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*(f>low)*np.exp(-(f/high)**2))
 return a/a.std()
def save(name,a):
 with wave.open(str(Path(__file__).with_name(name+'.wav')),'wb') as out:
  out.setparams((1,2,rate,0,'NONE','NONE'))
  out.writeframes((np.clip(a,-1,1)*32760).astype('<i2').tobytes())
def swell(n):return .5+.5*np.cos(t*np.pi*n/6)
save('shore',.055*noise(65,480)+(.035+.048*swell(4)*swell(1))*noise(350,2900)+.025*swell(3)*noise(1200,5800))
s=.045*noise(100,480)*(.6+swell(2))
for a in [.7,1.37,2,4.7,5.9,6.32,8.4,8.99,10.6]:
 d=np.maximum(t-a,0)
 s+=np.sin(np.pi*2*(109*d-27*d*d))*np.exp(-d*15)*.29+.09*noise(500,2600)*np.exp(-d*54)*(t>a)
save('court',s)
