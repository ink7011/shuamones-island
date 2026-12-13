layer('AIR01')
lacquer=mat('Obsidian metallic','242b30',.225,.64)
gilt=mat('Champagne trim','c09a61',.28,.82)
window=mat('Solar grey','133346',.073,.24,.64)
leather=mat('Oyster','c6a885',.62)
# Transverse stations along the centreline. Skids rest on local Y=0.
stations=[(-3.75,.31,.32,1.94),(-3.35,.46,.57,1.73),(-2.52,.888,.97,1.66),(-1.9,1.11,1.11,1.64),(-1,1.226,1.18,1.611),(.96,1.23,1.18,1.61),(1.84,1.137,1.128,1.592),(2.44,.98,.978,1.48),(2.96,.758,.749,1.31),(3.43,.516,.458,1.135),(3.74,.289,.226,1.08),(3.81,.052,.055,1.06)]
def at(i,k,extra=0):
 x,w,h,y=stations[i]
 t=k*tau/40
 return (x,y+(h+extra)*sin(t),(w+extra)*cos(t))
# Skin and glass use the same border vertices.
for i in range(len(stations)-1):
 for k in range(40):
  a=k if k<10 else 19-k
  clear=(3<=i<=6 and (a>=0 and a<=5 or k==39 or k==20)) or (7<=i<=8 and k<=19)
  seal([at(i,k),at(i,k+1),at(i+1,k+1),at(i+1,k)],window if clear else lacquer)
seal([at(11,k) for k in range(40)],lacquer)
for side in [-1,1]:
 def q(k):return k if side==1 else 20-k
 for i in [3,4,5,6,7]:
  tube([at(i,q(k),.01) for k in range(-1,7)],.038,lacquer)
 for k in [-1,6]:
  tube([at(i,q(k),.011) for i in range(3,8)],.026,gilt)
 tube([at(i,q(-2),.013) for i in range(1,10)],.017,gilt)
 for x in [-1.66,1.53]:
  rod((x,.94,.69*side),(x,.082,1.26*side),.081,lacquer)
 tube([(-2.17,.061,1.26*side),(2.12,.061,1.26*side),(2.42,.143,1.26*side),(2.65,.31,1.26*side)],.06,lacquer,14)
 rod((-.99,2.65,.56*side),(-2.55,2.69,.62*side),.263,chrome,.19,24)
 oval(-.44,2.704,.413*side,3.77,.824,.77,lacquer,n=24)
 for j in range(7):rod((-.61+j*.119,2.67,.802*side),(-.71+j*.119,2.91,.746*side),.023,br)
 for x in [-1.28,.1,1.49]:
  upholstery(x,1.05,side*.504,.859,.27,.749,leather,0,1)
  oval(x-.37,1.502,side*.504,.205,1.07,.749,leather)
  oval(x-.41,2.042,side*.504,.22,.324,.479,iv)
 box(2,.97,side*.395,.36,.614,.68,dark,.14)
 box(1.811,1.21,side*.395,.026,.257,.464,window)
tube([at(i,10,.018) for i in range(7,10)],.035,lacquer)
layer('Fenestron')
rod((-2.65,1.96,0),(-9.62,2.44,0),.552,lacquer,.147,28)
torus(-10.36,2.522,0,.924,.165,lacquer,56,12)
torus(-10.36,2.522,-.148,.92,.023,gilt)
rod((-10.36,2.522,-.24),(-10.36,2.522,.24),.149,chrome)
for i in range(10):
 a=i*tau/10
 rod((-10.36,2.522,0),(-10.36+.731*cos(a),2.522+.731*sin(a),0),.054,dark,.034)
loft([[(u,y,z) for u,z in rim(x,0,w,.21,.092)] for x,y,w in [(-10.35,3.32,1.21),(-10.73,4.12,.874),(-11.24,4.65,.64)]],lacquer,True)
box(-7.58,2.23,0,.534,.084,3.38,lacquer,.216)
layer('Rotor')
cyl(0,3.215,0,.097,.72,chrome)
for i in range(4):
 a=i*pi/2+.12
 def blade(r,z,h):return r*cos(a)-z*sin(a),h,r*sin(a)+z*cos(a)
 rod((0,3.526,0),blade(.81,0,3.526),.072,chrome)
 rod(blade(.304,0,3.056),blade(.622,0,3.512),.029,gilt)
 loft([[blade(r,z+offset,h+v) for z,v in [(-w,.012),(-w*.28,.047),(w,0),(-w,-.018)]] for r,h,w,offset in [(.68,3.525,.092,0),(1.2,3.512,.192,0),(5.97,3.38,.159,0),(6.68,3.27,.131,.223)]],lacquer,True)
oval(0,3.654,0,.892,.241,.892,lacquer,n=26)
