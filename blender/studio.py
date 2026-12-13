"""Small mesh library for original architectural assets. Dimensions in metres.
Use island coordinates (x, elevation, z). +Z faces the beach."""
import bpy as B, bmesh, os, math
from math import sin,cos,pi,tau,sqrt
from collections import defaultdict
B.ops.wm.read_factory_settings(use_empty=True)
B.context.scene.unit_settings.system='METRIC'
B.context.preferences.filepaths.save_version=0
palette={}
def mat(label,h,rough=.56,metal=0,alpha=1,emit=0):
 m=B.data.materials.new(label);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 rgba=tuple((i/255)**2.2 for i in bytes.fromhex(h))+(alpha,)
 m.diffuse_color=rgba;bs.inputs['Base Color'].default_value=rgba;bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal;bs.inputs['Alpha'].default_value=alpha
 if emit:
  bs.inputs['Emission Color'].default_value=rgba;bs.inputs['Emission Strength'].default_value=emit
 if alpha<1:m.surface_render_method='BLENDED'
 palette[label]=m;return label
iv=mat('Ivory','f7edda')
white=mat('Porcelain','fffaf0',.25)
stone=mat('Travertine','cebda3',.68)
sand=mat('Limestone','e2d6bd',.72)
wood=mat('Walnut','75402c',.42)
oak=mat('Teak','bc8151',.5)
dark=mat('Ebony','241f21',.34)
br=mat('Bronze','533e30',.32,.76)
gold=mat('Brass','d6a55d',.26,.69)
chrome=mat('Marine steel','b3c1be',.19,.72)
ink=mat('Ocean','0d3644',.28)
green=mat('Jade','176656')
mint=mat('Sage','85b7a5')
red=mat('Paprika','d95432')
sun=mat('Saffron','ffb53e')
blue=mat('Azure','217db4')
tv=mat('Display','09151e',.15,.28)
lamp=mat('Alabaster','ffdf98',.32,0,1,1.5)
glass=mat('Glazing','8bbcc5',.09,.16,.26)
water=mat('Pool','18aabd',.12,.1,.65)
fabric=mat('Boucle','eee0c6',.87)
leaf=mat('Leaf','407539')
groups=defaultdict(dict)
group='Main'
def layer(name):
 global group
 group=name
def put(vertices,faces,m,smooth=False,bevel=0):
 vs,fs,materials,ids=groups[group].setdefault((smooth,bevel),([],[],[],[]))
 offset=len(vs)
 if m not in materials:materials.append(m)
 ix=materials.index(m)
 vs.extend((x,-z,y) for x,y,z in vertices)
 for f in faces:fs.append(tuple(offset+i for i in f));ids.append(ix)
def loft(rings,m,smooth=False,bevel=0):
 n=len(rings[0]);faces=[tuple(range(n)),tuple(reversed(range(n*(len(rings)-1),n*len(rings))))]
 for j in range(len(rings)-1):
  for k in range(n):
   a=j*n+k;b=j*n+(k+1)%n
   faces.append((a,a+n,b+n,b))
 put([v for ring in rings for v in ring],faces,m,smooth,bevel)
def rim(x,z,w,d,r=0,a=0,n=5):
 r=min(r,w*.499,d*.499)
 if not r:pts=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
 else:
  pts=[]
  for j,(u,v) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
   for i in range(n):
    t=pi*.5*(j+i/(n-1));pts.append((u*(w*.5-r)+r*cos(t),v*(d*.5-r)+r*sin(t)))
 return [(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)) for u,v in pts]
def box(x,y,z,w,h,d,m=iv,r=0,a=0,b=0):
 pts=rim(x,z,w,d,r,a)
 loft([[(u,y+j*h*.5,v) for u,v in pts] for j in [-1,1]],m,False,b)
def rod(a,b,r,m=br,r2=None,n=10):
 from mathutils import Vector
 p=Vector(a);q=Vector(b);t=(q-p).normalized()
 u=t.cross(Vector((0,1,0)) if abs(t.y)<.95 else Vector((1,0,0))).normalized()
 v=u.cross(t)
 loft([[tuple(c+(u*cos(i*tau/n)+v*sin(i*tau/n))*rr) for i in range(n)] for c,rr in [(p,r),(q,r if r2 is None else r2)]],m)
def cyl(x,y,z,r,h,m=iv,r2=None,n=20):rod((x,y-h/2,z),(x,y+h/2,z),r,m,r2,n)
def oval(x,y,z,w,h,d,m=iv,a=0,n=12):
 rings=[]
 for j in range(9):
  t=(j-4)*pi/8;ring=[]
  for i in range(n):
   u=w*.5*max(.002,cos(t))*cos(i*tau/n);v=d*.5*max(.002,cos(t))*sin(i*tau/n)
   ring.append((x+u*cos(a)+v*sin(a),y+h*.5*sin(t),z-u*sin(a)+v*cos(a)))
  rings.append(ring)
 loft(rings,m,True)
def frame(x,y,z,w,h,m=wood):
 box(x,y,z,w,h,.067,m)
 box(x,y,z+.04,w-.11,h-.11,.025,iv)
 for i,c in enumerate([ink,mint,red,sun]):
  box(x+.12*w*sin(i*2),y+h*(.23-i*.15),z+.06+i*.01,w*(.37+i*.04),h*.135,.015,c,.006)
def plant(x,y,z,s=1):
 cyl(x,y+.23*s,z,.19*s,.46*s,stone,.25*s)
 for i in range(10):
  a=i*2.4;r=.34*s
  end=(x+r*cos(a),y+(.86+.25*sin(a*4))*s,z+r*sin(a))
  rod((x,y+.39*s,z),end,.012*s,green,n=5)
  oval(*end,.23*s,.42*s,.1*s,leaf if i%3 else green,-a,8)
def chair(x,y,z,m=green,angle=0):
 for i in [-1,1]:
  for j in [-1,1]:cyl(x+i*.185,y+.22,z+j*.185,.022,.44,wood,n=6)
 box(x,y+.47,z,.52,.11,.52,m,.09,angle,.018)
 box(x-.222*sin(angle),y+.702,z-.222*cos(angle),.51,.43,.088,m,.043,angle,.018)
def table(x,y,z,w=1.45,d=.89,m=oak):
 box(x,y+.77,z,w,.09,d,m,.086,b=.012)
 cyl(x,y+.36,z,.088,.72,br);cyl(x,y+.03,z,.34,.06,br)
def upholstery(x,y,z,w,h,d,m,a,seed):
 # Pinched boxing, slightly crowned top and an asymmetric compression fold.
 rings=[]
 for j,(f,k) in enumerate([(-.5,.79),(-.42,.96),(-.14,1),(.23,1),(.41,.965),(.49,.8),(.54,.46)]):
  ring=[]
  for i,(u,v) in enumerate(rim(0,0,w*k,d*k,min(.129,d*.42),0,6)):
   fold=.012*sin(3*i+seed)*sin(j*pi/6)
   v+=fold
   ring.append((x+u*cos(a)+v*sin(a),y+f*h+fold*.43,z-u*sin(a)+v*cos(a)))
  rings.append(ring)
 loft(rings,m,True)
 if w>1.1:
  seam=rings[3]
  for i,q in enumerate(seam):rod(seam[i-1],q,.006,m,n=5)
def sofa(x,y,z,w=3,m=fabric,a=0):
 def p(u,v):return x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)
 box(x,y+.19,z,w,.26,1,m,.126,a,.055)
 box(x,y+.037,z,w-.28,.083,.77,wood,.079,a)
 for i in [-1,1]:
  xx,zz=p(i*(w/2-.108),0)
  box(xx,y+.43,zz,.235,.52,1,m,.11,a,.05)
 for j in range(3):
  u=(j-1)*(w-.47)/3
  for v,h,th,d in [(.09,.38,.2,.73),(-.36,.6,.63,.23)]:
   xx,zz=p(u,v)
   if w>=3.8:upholstery(xx,y+h,zz,(w-.52)/3,th,d,m,a,j)
   else:box(xx,y+h,zz,(w-.49)/3,th,d,m,.105,a,.065)
 for i in [-1,1]:
  xx,zz=p(i*(w*.5-.49),-.13);oval(xx,y+.68,zz,.44,.45,.23,green if i>0 else oak,a)
def bed(x,y,z,m=green):
 box(x,y+.23,z,2.14,.39,2.29,wood,.1)
 box(x,y+.54,z,2.14,.34,2.26,white,.13,b=.08)
 box(x,y+.76,z-1.1,2.35,1.45,.14,m,.058,b=.03)
 box(x,y+.74,z+.34,2.19,.16,1.64,iv,.072,b=.046)
 box(x,y+.83,z+.79,2.23,.086,.49,m,.04,b=.026)
 for s in [-1,1]:
  oval(x+s*.51,y+.81,z-.68,.96,.24,.54,white)
  box(x+s*1.52,y+.32,z-.71,.61,.62,.6,oak,.05)
  cyl(x+s*1.52,y+.86,z-.71,.035,.47,br);cyl(x+s*1.52,y+1.11,z-.71,.208,.26,lamp,.14)
def output(path,split=False):
 B.context.scene.name=os.path.basename(path)
 allobjs=[]
 for key,sections in groups.items():
  col=B.data.collections.new(key);B.context.scene.collection.children.link(col)
  objs=[]
  for (smooth,bevel),(vs,fs,materials,ids) in sections.items():
   mesh=B.data.meshes.new(key);mesh.from_pydata(vs,[],fs)
   for name in materials:mesh.materials.append(palette[name])
   mesh.polygons.foreach_set('material_index',ids)
   if smooth:
    for f in mesh.polygons:f.use_smooth=True
   o=B.data.objects.new(key,mesh);col.objects.link(o);objs.append(o)
   if bevel:
    B.context.view_layer.objects.active=o
    mod=o.modifiers.new('Soft edges','BEVEL');mod.width=bevel;mod.segments=2;mod.harden_normals=True
    B.ops.object.modifier_apply(modifier=mod.name)
  B.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  B.context.view_layer.objects.active=objs[0]
  if len(objs)>1:B.ops.object.join()
  objs[0].name=key;allobjs.append(objs[0])
 B.ops.object.select_all(action='DESELECT')
 B.ops.wm.save_as_mainfile(filepath=os.path.abspath(path+'.blend'))
 for suffix in (['','-inside'] if split else ['']):
  for o in allobjs:o.select_set(not split or o.name.startswith('In_')==bool(suffix))
  B.ops.export_scene.gltf(filepath=os.path.abspath(path+suffix+'.glb'),use_selection=True,export_texcoords=False,export_tangents=False,export_cameras=False,export_lights=False)
