layer('K01')
inlay=mat('Amber perimeter','ffb85a',.33,0,1,2.1)
steel=mat('Blued steel','354045',.26,.76)
# Datum is the moving deck top. Outer ring clearance 60 mm.
cyl(0,-.14,0,3.49,.19,steel,n=128)
cyl(0,-.026,0,3.445,.049,stone,n=128)
for r,y,d,m in [(3.47,-.062,.013,gold),(3.4,-.006,.009,gold),(3.27,-.004,.011,inlay),(2.69,-.003,.004,br),(1.7,-.003,.004,br)]:
 torus(0,y,0,r,d,m,128,6,True)
for i in range(32):
 a=tau*i/32
 rod((2.69*cos(a),-.002,2.69*sin(a)),(3.26*cos(a),-.002,3.26*sin(a)),.003,br,n=5)
 cyl(3.348*cos(a),-.001,3.348*sin(a),.021,.003,steel,n=9)
for s in (-1,1):
 for z in [-.846,.846]:box(s*1.375,-.001,z,.773,.003,.264,steel,.041)
layer('Carriage')
cyl(0,-.282,0,2.91,.089,steel,n=80)
torus(0,-.359,0,2.771,.047,chrome,80,7,True)
for i in range(8):
 a=i*tau/8
 rod((0,-.453,0),(2.62*cos(a),-.389,2.62*sin(a)),.126,steel)
cyl(0,-.52,0,.74,.166,br,n=48)
layer('Shaft')
# Fixed U-channel rails, outboard of the moving radius and below the slab.
for a in [pi*.24,pi*.76,pi*1.19,pi*1.93]:
 x,z=3.69*cos(a),3.69*sin(a)
 for h in [1.18,4.739]:box(x,h,z,.241,.154,.241,steel,.032)
 cyl(x,2.95,z,.082,3.4,chrome)
 for j in range(4):cyl(x,1.4+j, z,.105,.087,br,n=16)
 rod((x*.972,1.33,z*.972),(x*.972,4.58,z*.972),.014,inlay)
for r in [3.52,3.645]:
 torus(0,1.097,0,r,.008,gold,96,6,True)
# Pressure ram, upper coupling and pitside guide bush.
layer('Ram')
cyl(0,-.5,0,.292,1.0,chrome,n=40)
layer('Collar')
cyl(0,.345,0,.434,.18,steel,n=40)
cyl(0,.45,0,.356,.03,gold,n=40)
