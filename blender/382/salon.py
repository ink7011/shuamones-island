# blender -b -t 4 -P blender/382/salon.py
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
build=here.parent/'375'/'build.py'
exec(compile(build.read_text().split("if name=='X01-candidate'")[0],str(build),'exec'),dict_env:={'__file__':str(build)})
globals().update(dict_env)
name='salon'
original=st.plant
glaze=mat('Celadon','b9b499',.31)
earth=mat('Loam','342519',.95)
foliage=[mat('Strelitzia '+str(i),c,.43+i*.05) for i,c in enumerate(['235339','3d7148','64934e'])]
def specimen(x,y,z,s=1):
 if z!=4.74 or s!=2.21:return original(x,y,z,s)
 loft([[(x+r*cos(i*tau/64),h,z+r*sin(i*tau/64)) for i in range(64)] for h,r in [(0,.21),(.035,.21),(.06,.24),(.37,.312),(.55,.326),(.59,.32),(.595,.298),(.535,.294)]],glaze,True)
 torus(x,.045,z,.226,.011,br)
 cyl(x,.54,z,.292,.02,earth,n=40)
 for i in range(64):
  a=tau*i/64
  rod((x+.24*cos(a),.06,z+.24*sin(a)),(x+.324*cos(a),.55,z+.324*sin(a)),.004,glaze,n=4)
 for i in range(13):
  a=i*2.4+x;u=i/12
  h=.81+.99*u+.06*cos(i*12.7);r=.31-.2*u
  def v(t,w):
   b=.136*(.02+sin(pi*t)**.69)*w*(1+.09*sin(19*t+a))
   d=r+t*(.52-.29*u)+.04*sin(t*pi)
   return (x+d*cos(a)-b*sin(a),h+(.35+.59*u)*t-.46*t*t+.04*abs(w)*sin(t*pi)+b*.29*sin(a+3*t),z+d*sin(a)+b*cos(a))
  rod((x+.09*cos(a),.55,z+.09*sin(a)),v(0,0),.014,green,.007,7)
  vs=[v(j/14,k/2) for j in range(15) for k in range(-2,3)]
  faces=[(j,j+1,j+6,j+5) for j in range(70) if j%5<4]
  put(vs,faces,foliage[i%3],True)
  tube([v(j/14,0) for j in range(14)],.003,mint,4)
st.plant=specimen
exec((src/'villa.py').read_text())
for key in list(groups):
 if not key.startswith('In_'):del groups[key]
program=(root/'blender/studio.py').read_text().split('def output(path,split=False):')[1].replace(' B.ops.wm.save_as_mainfile',' finish()\n B.ops.wm.save_as_mainfile').replace('export_texcoords=False','export_texcoords=True').replace("path+suffix+'.glb'","str(root/'public/hero/salon382.glb')")
exec('def save(path,split=False):'+program)
save(str(here/'salon'))
