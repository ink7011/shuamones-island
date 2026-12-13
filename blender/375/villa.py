# Tailored crown panels, radial seat compression and raised welts.
def tailored(x,y,z,w,h,d,m,a,seed):
 rings=[]
 def at(u,v,k):
  return (x+u*cos(a)+v*sin(a),y+h*k,z-u*sin(a)+v*cos(a))
 for f,k in [(-.51,.86),(-.44,.963),(-.34,.992),(-.16,1),(.18,1),(.35,.987),(.43,.965),(.5,.87),(.526,.67),(.526,.43),(.495,.19)]:
  r=[]
  for u,v in rim(0,0,w*k,d*k,min(.131,d*.41)*k,0,8):
   wave=sin(42*u+seed+f*3.1)*.004+sin(18*u+v*11+2*f)*.008
   indent=.039*math.exp(-((u-.13*seed)**2)/.074)*max(f,0)
   r.append(at(u,v+wave,k*0+f+.62*wave-indent))
  rings.append(r)
 loft(rings,m,True)
 tube(rings[5]+rings[5][:1],.0055,iv,5)
st.upholstery=tailored
legacy('villa')
layer('Pavilions')
for s in [-1,1]:
 for j in range(5):
  x=s*12+(j-2)*1.925
  box(x,4.73,8.823,1.88,.954,.018,glass)
  for k in [-.67,.67]:box(x+k,4.262,8.823,.074,.118,.078,br,.019)
 for j in range(12):
  x=12*s+(j-5.5)*.896
  box(x,8.171,9.05,.887,.092,1.05,oak,.015)
  if j%2:cyl(x,8.12,9.13,.058,.02,lamp)
 box(s*12,3.937,8.962,9.29,.023,.041,lamp)
layer('In_Couture')
for i in range(3):
 x=-3.86+1.83*i
 # soft, concave back cushions with corner tucks and hem
 rings=[]
 for j in range(17):
  f=(j-8)/8
  side=1-.08*f*f
  ring=[]
  for k in range(28):
   a=tau*k/28
   u=math.copysign(abs(cos(a))**.51,cos(a))
   v=math.copysign(abs(sin(a))**.61,sin(a))
   tuck=.025*sin(14*f+2*u)*abs(u)**4
   ring.append((x+u*.338*side,.87+f*.313,1.591+.104*f+v*(.17-.087*f*f-.049*u*u+tuck)))
  rings.append(ring)
 loft(rings,[mint,iv,fabric][i],True)
 tube([ring[14] for ring in rings],.005,iv,5)
for j in range(32):
 u=j/31
 x=-3.24+u*.79+.046*sin(4)
 y=.19+.024*sin(29*u+2)+.011*sin(71*u-3)
 rod((x,y,1.01),(x+.013*sin(j),y-.071,1.024),.0038,mint,n=5)
# Vent seam and controller controls
for i in range(11):box(-10.23,.806+.037*i,-1.083,.14,.011,.017,br)
for x in [-12.47,-11.53]:
 for i in range(4):cyl(x+.109+.022*cos(i*pi/2),.676,1.974+.022*sin(i*pi/2),.008,.014,ink,n=7)
