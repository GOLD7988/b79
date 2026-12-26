# sound for the test scene: everything synthesised (numpy/scipy), timed to film.ts
import numpy as np, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=48000; D=10; N=SR*D; t=np.arange(N)/SR; r=np.random.default_rng(4); out=np.zeros((N,2))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a): return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def put(x,at,g=1,pan=0.0):
    i=int(at*SR); x=x[:max(0,N-i)]; out[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.4; out[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.4
def nz(d): return r.standard_normal(int(d*SR))
def env(n,a,d): q=np.arange(n)/SR; return np.minimum(1,q/a)*np.exp(-np.maximum(0,q-a)/d)
# breeze + crowd murmur (hushes when they see the plane)
out+=np.stack([lp(r.standard_normal(N),500),lp(r.standard_normal(N),500)],1)*.05*(1+.3*np.sin(t*1.3))[:,None]
hush=np.clip(1-(t-4.2)/1.2,.12,1); 
mur=sum(bp(r.standard_normal(N),f,f*1.25)*(0.5+.5*np.sin(t*w+k)) for k,(f,w) in enumerate([(280,3.1),(420,4.3),(600,5.2),(900,6.1),(1300,7.3)]))
out+=np.stack([mur,np.roll(mur,900)],1)*.10*hush[:,None]
# freewheel ticks + pedal whirr
for k in range(260):
    at=k/26
    if at<7.9: put(bp(nz(.012),2500,6500)*env(int(.012*SR),.001,.003),at,.10+.05*(at>4.6),-.1)
# bell: ding-ding
for at in (.75,.95):
    q=np.arange(int(1.1*SR))/SR; put(sum(a*np.sin(2*np.pi*f*q) for f,a in((2350,1),(4720,.5),(6900,.25)))*np.exp(-q*5),at,.10,-.3)
# gasp of realisation: two rising 'huh' voices
for at,f0,p in((4.45,430,.3),(5.0,520,-.2)):
    q=np.arange(int(.42*SR))/SR; f=f0*(1+.55*np.clip(q/.16,0,1)); ph=2*np.pi*np.cumsum(f)/SR; v=sum(np.sin(ph*h)/h**1.1 for h in range(1,9)); put((bp(v,600,2600)*1.2+bp(nz(.42),1500,5000)*.25)*env(len(q),.03,.13),at,.16,p)
# the plane: no engines, only air. slow swell, huge pass, doppler falling
g=np.exp(-np.abs(t-6.45)/np.where(t<6.45,.75,.42)); w=r.standard_normal(N); air=np.zeros(N)
for lo,hi,sh,a in((60,240,1,1.3),(240,900,1.4,.9),(900,3800,2.2,.55)): air+=bp(w,lo,hi)*g**sh*a
pan=np.clip((t-6.3)*1.2,-.5,.5); out[:,0]+=air*.85*np.sqrt((1-pan)/2)*1.4; out[:,1]+=air*.85*np.sqrt((1+pan)/2)*1.4
whis=np.sin(2*np.pi*np.cumsum(np.interp(t,[0,5.5,6.4,7.2,10],[900,980,900,560,500]))/SR)*np.exp(-((t-6.2)/.8)**2); out+=whis[:,None]*.05
# touchdown: thud, two tyre chirps, two bangs
def thud(at,g,f=55): q=np.arange(int(.7*SR))/SR; put(np.sin(2*np.pi*(f*q+18*(1-np.exp(-q*14))/14*2))*np.exp(-q*7)+lp(nz(.7),180)*np.exp(-q*9)*1.6,at,g)
thud(7.55,.75)
def screech(at,d,g,f): 
    q=np.arange(int(d*SR))/SR; fr=f*(1-.25*q/d)*(1+.012*lp(r.standard_normal(len(q)),40)*6); ph=2*np.pi*np.cumsum(fr)/SR; put((np.sign(np.sin(ph))*.3+np.sin(ph*2.02)*.3+bp(nz(d),1200,4200)[:len(q)]*.7)*np.minimum(1,q/.01)*np.exp(-q*3/d),at,g)
screech(7.56,.8,.14,1250); screech(7.6,.6,.10,1620); screech(7.75,.5,.05,900)
for at in(7.83,8.02): put(nz(.28)*env(int(.28*SR),.001,.035),at,.42,.2); thud(at,.3,80)
# nose drops and scrapes to a stop
thud(8.44,.65,48); s=np.clip((t-8.44)/.03,0,1)*np.exp(-np.clip(t-8.44,0,9)*1.35); out+=((bp(r.standard_normal(N),500,1500)*.6+bp(r.standard_normal(N),2600,5200)*.35)*(.7+.3*np.sign(np.sin(t*2*np.pi*31)))*s)[:,None]*.42
# bikes brake, two blinks
screech(7.5,.7,.035,2600)
for at in(9.6,): 
    for k in(0,.09): q=np.arange(int(.05*SR))/SR; put(np.sin(2*np.pi*(700+900*q/.05)*q)*np.exp(-q*70),at+k,.16)
out*=np.minimum(1,(D-t)/.12)[:,None]; out=np.tanh(out*1.25); out*=.89/np.abs(out).max()
wavfile.write(sys.argv[1],SR,(out*32767).astype(np.int16)); print('rms',np.sqrt((out**2).mean()))
