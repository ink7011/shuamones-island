import bpy as b, math, random, os
from mathutils import Vector
from math import pi,sin,cos
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(81)
def obj(p,d,c,kind='round',angle=0):
 if kind=='box':b.ops.mesh.primitive_cube_add()
 elif kind=='rod':b.ops.mesh.primitive_cylinder_add(vertices=7,radius=1,depth=2)
 else:b.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=7)
 o=b.context.object;o.location=p;o.scale=d;o.rotation_euler[1]=angle
 m=b.data.materials.get(c) or b.data.materials.new(c)
 m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 o.data.materials.append(m);return o
def rod(a,b1,r,c):
 v=Vector(b1)-Vector(a)
 o=obj((Vector(a)+Vector(b1))/2,(r,r,v.length/2),c,'rod')
 o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def finish(name):
 b.ops.object.select_all(action='SELECT')
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 b.ops.object.join();o=b.context.object;o.name=name;o.hide_set(True)
white='fff2d7';dark='132b42';wood='aa6436'
def surface(name,verts,faces,colors,smooth=True):
 mesh=b.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
 o=b.data.objects.new(name,mesh);b.context.collection.objects.link(o)
 palette=list(dict.fromkeys(colors))
 for c in palette:
  m=b.data.materials.get(c) or b.data.materials.new(c)
  m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
  mesh.materials.append(m)
 for f,c in zip(mesh.polygons,colors):f.material_index=palette.index(c);f.use_smooth=smooth
 b.context.view_layer.objects.active=o
 return o

def fin(points,c,span=.009):
 # Closed membrane, tapered towards the trailing edge
 n=len(points);v=[(x,y+s*span,z) for s in (-1,1) for x,y,z in points]
 f=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(j,j+n,(j+1)%n+n,(j+1)%n) for j in range(n)]
 surface('fin',v,f,[c]*len(f),False)
def reef_fish(name,c,h):
 small=name=='silver'; n=10 if small else 20
 # station x, radius and height. Painted bands follow the actual body.
 xs=[-.45,-.37,-.29,-.19,-.05,.11,.23,.32,.41,.48] if small else [-.45,-.39,-.34,-.32,-.28,-.22,-.15,-.11,-.09,-.02,.01,.09,.16,.19,.21,.27,.29,.33,.39,.435,.475]
 v=[];faces=[];cols=[]
 for i,x in enumerate(xs):
  t=(x+.45)/.93
  r=.125*(1-t)+.97*max(0,sin(t*pi))**.73*(.63+.69*t)
  for j in range(n):
   a=j*2*pi/n
   z=h*.47*r*sin(a)
   u=x+(.036*sin(a)**2 if name=='clown' else -.021*sin(a))*r
   v.append((u,r*(.069 if small else .137)*cos(a),z))
   if not i:continue
   k=(i-1)*n+j;l=(i-1)*n+(j+1)%n
   faces.append((k,l,l+n,k+n))
   tone=c
   if name=='clown':
    if i in (4,9,15):tone=white
    elif i in (3,5,8,10,14,16):tone='452832'
    elif sin(a)<-.56:tone='ffae46'
   elif small:tone='346584' if sin(a)>.4 else ('d7fbff' if j in (0,4) else c)
   else:
    if i in (5,15,16):tone=dark
    elif i in (4,6,14,17) or sin(a)<-.8:tone='fff3ab'
    elif i in (8,10,12) and sin(a)>.06:tone='ec9122'
   cols.append(tone)
 faces.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 surface('flank',v,faces,cols+[dark,c])
 tail='e5b14c' if name=='butterfly' else c
 fin([(-.38,0,-h*.081),(-.625,0,-h*.37),(-.575,0,0),(-.625,0,h*.37),(-.38,0,h*.081)],tail)
 for s in [-1,1]:
  # paired pelvic outline and ribbed dorsal sail
  fin([(-.38,0,s*h*.08),(-.32,0,s*h*.46),(-.15,0,s*h*.595),(.16,0,s*h*.405),(-.04,0,s*h*.27)],tail)
  x=.29 if not small else .32
  y=s*(.109 if not small else .057)
  if small:
   rod((x,y,0),(x,y+s*.011,0),.018,dark)
   continue
  obj((x,y,.042),(.054,.023,.055),'d89533')
  obj((x,y+s*.016,.042),(.041,.018,.043),dark)
  obj((x+.014,y+s*.031,.055),(.011,.006,.01),white)
  fin([(.126,.126*s,-.016),(-.135,.193*s,-.129),(-.078,.182*s,.011)],'e89026')
  for i in range(6):
   rod((-.365,.007*s,h*(i-2.5)*.024),(-.58,.007*s,h*(i-2.5)*.113),.005,'ffd58a')
  if name=='butterfly':
   obj((-.185,.105*s,.151),(.064,.02,.064),white)
   obj((-.185,.119*s,.151),(.052,.013,.052),dark)
 finish(name)

# Ghost crab shell, stalked eyes and jointed chelae. +Z in game is -Y in Blender.
for s in (-1,1):
 for j in range(4):
  p=(.05*s,(j-1.5)*.018,.043)
  q=(s*(.108+.012*sin(j)),(j-1.5)*.052,.078)
  r=(s*.146,(j-1.5)*.072,.026)
  rod(p,q,.011,'dc8044');rod(q,r,.008,'ef9856')
  rod(r,(s*.166,(j-1.5)*.082,.002),.005,white)
 rod((.035*s,-.027,.068),(.041*s,-.044,.117),.009,'e99954')
 obj((.041*s,-.044,.117),(.014,.014,.016),dark)
 obj((.043*s,-.056,.121),(.004,.004,.004),white)
 rod((.048*s,-.032,.048),(.105*s,-.082,.064),.016,'bd471c')
 obj((.09*s,-.097,.078),(.031,.023,.027),'e86b29')
 for k in (-1,1):rod((.088*s,-.105,.077+k*.014),(.061*s,-.129,.075+k*.007),.009,'ffcc92')
obj((0,0,.057),(.086,.063,.04),'c75829')
for j in range(9):
 a=j*2.4;r=.028+.016*sin(j)
 obj((r*cos(a),r*sin(a),.092-.006*sin(j)),(.009,.006,.004),'f6b772')
finish('crab')

for name,c,ratio in [('clown','ff7420',.48),('butterfly','ffca24',.83),('angel','2769cf',.75),('parrot','28dac4',.42),('blue','118cfe',.48),('silver','a1d7e2',.24),('shark','738f9e',.19),('whale','465568',.22)]:
 if name in ('butterfly','silver','clown'):
  reef_fish(name,c,ratio);continue
 if name=='whale':
  # Tapered peduncle, broad square forehead and paired horizontal flukes
  rings=[(-.52,.013,0),(-.44,.025,.005),(-.32,.042,.016),(-.18,.073,.018),(.01,.089,.016),(.17,.094,.011),(.32,.101,.021),(.46,.087,.03),(.505,.066,.033),(.52,.008,.033)]
  verts=[];faces=[]
  for i,(x,r,h) in enumerate(rings):
   for j in range(20):
    a=j*pi/10;verts.append((x,r*cos(a),h+r*sin(a)))
    if i:
     u=i*20+j;v=i*20+(j+1)%20;faces.append((u-20,v-20,v,u))
  mesh=b.data.meshes.new('body');mesh.from_pydata(verts,[],faces)
  o=b.data.objects.new('w',mesh);b.context.collection.objects.link(o)
  bump=obj((-.18,0,.084),(.059,.023,.019),c)
  mesh.materials.append(bump.data.materials[0])
  for f in mesh.polygons:f.use_smooth=True
  obj((.324,0,-.061),(.15,.048,.013),'95a6b2')
  for s in [-1,1]:
   obj((.205,s*.091,-.008),(.006,.006,.006),dark)
   o=obj((.112,s*.105,-.043),(.069,.022,.013),c);o.rotation_euler[2]=-s*.52
   o=obj((-.503,s*.076,0),(.046,.102,.011),c);o.rotation_euler[2]=s*.46
  finish(name);continue
 obj((0,0,0),(.48,.14,ratio*.48),c)

 for s in (-1,1):
  obj((.31,s*.105,.055*ratio),(.045,.028,.045),white)
  obj((.32,s*.128,.055*ratio),(.031,.015,.031),dark)
  obj((-.105,s*.151,-.045),(.16,.062,.05),c,angle=-.45)
  obj((-.53,s*.13 if name=='whale' else 0,0 if name=='whale' else .085*s),(.158,.16 if name=='whale' else .026,.047 if name=='whale' else .07),c if name!='blue' else 'ffcd15',angle=s*.74)
 if name!='whale':obj((-.065,0,.44*ratio),(.17,.034,.092),dark if name=='clown' else c,angle=.54)
 for x in {'clown':[.205],'butterfly':[.26,-.21],'angel':[.21,.06,-.09,-.24]}.get(name,[]):
  f=math.sqrt(1-(x/.48)**2)
  obj((x,0,0),(.06,.154*f,ratio*.51*f),{'clown':white,'butterfly':dark,'angel':'ffd739'}[name],angle=.09)
 finish(name)
for name,c in [('green','5d7341'),('hawksbill','aa6327')]:
 obj((0,0,0),(.54,.39,.18),c)
 for i in range(7):
  a=i*pi/3
  obj((.32*cos(a) if i else 0,.21*sin(a) if i else 0,.132 if i else .17),(.155,.123,.032),'cea65e','rod')
 obj((.55,0,0),(.19,.115,.105),c)
 for s in [-1,1]:
  obj((.62,s*.095,.03),(.022,.02,.022),dark)
  for x,r in [(.16,.36),(-.39,.18)]:
   o=obj((x,s*(r+.2),-.05),(.12,r,.046),c);o.rotation_euler[2]=s*.65
 finish(name)
for name,c in [('ray','987f6c'),('manta','193346')]:
 obj((0,0,0),(.4,.34,.085),c)
 for s in [-1,1]:
  o=obj((-.065,s*.36,0),(.24,.47 if name=='manta' else .27,.048),c);o.rotation_euler[2]=s*.44
  obj((.29,s*.13,.05),(.045,.04,.04),dark)
  if name=='manta':obj((.38,s*.16,.015),(.135,.044,.038),c)
 rod((-.16,0,0),(-1,0,.04),.015,c);finish(name)
# Staghorn colony. Shared, tapered branch cross sections with pale axial tips.
def twig(p,q,r,tone,tip=False):
 d=(q-p).normalized()
 u=d.cross(Vector((0,1,0))).normalized()
 v=d.cross(u)
 rings=[(0,1),(.62,.72),(.91,.52),(1,.19)] if tip else [(0,1),(1,.58)]
 vs=[];fs=[];cs=[]
 for j,(h,k) in enumerate(rings):
  for i in range(6):
   a=i*pi/3
   vs.append(tuple(p.lerp(q,h)+r*k*(cos(a)*u+sin(a)*v)+u*r*.24*sin(h*pi)))
   if j:
    l=(j-1)*6+i;m=(j-1)*6+(i+1)%6
    fs.append((l,m,m+6,l+6));cs.append(white if j==3 else tone)
 fs.append(tuple(range(len(vs)-6,len(vs))));cs.append(white if tip else tone)
 surface('corallite',vs,fs,cs)
for i in range(10):
 a=i*2.39996;r=.43*math.sqrt((i+1)/10)
 p=Vector((0,0,-.065));joint=Vector((r*.57*cos(a),r*.57*sin(a),.19+.06*sin(i)))
 end=Vector((r*cos(a),r*sin(a),.64+.18*cos(a*3)))
 twig(p,joint,.067,'ce644f')
 twig(joint,end,.049,'ed886b',True)
 for k in range(3):
  u=joint.lerp(end,.16+.25*k);b0=a+k*2.13
  v=u+Vector((.118*cos(b0),.118*sin(b0),.146+.062*sin(i+k)))
  twig(u,v,.033,'ffad88',True)
  if k==1:twig(u.lerp(v,.52),v+Vector((.069*cos(a),.069*sin(a),.083)),.024,'ffc391',True)
finish('coral')
for x in [-.39,.39]:
 rod((x,-.9,.15),(x,.9,.15),.04,wood)
 for y in [-.63,.63]:rod((x,y,-.09),(x,y,.25),.046,wood)
obj((0,0,.26),(.42,.94,.1),white,'box')
obj((0,.72,.48),(.42,.39,.11),white,'box').rotation_euler[0]=.6
obj((0,-.28,.37),(.33,.41,.024),'00a7aa','box');finish('lounger')
for name,l,w,c in [('yacht',7,2.1,white),('ski',1.45,.5,'ff7825'),('board',1.65,.39,'34c5c5')]:
 obj((0,0,0),(l,w,l*.115),c)
 obj((0,0,l*.048),(l*.96,w*.99,l*.055),dark)
 obj((0,0,l*.098),(l*.89,w*.92,l*.043),white)
 if name=='yacht':
  for k in range(2):
   z=1+k*.97
   obj((-1,0,z),(4.4-k,1.75-k*.32,.27),white,'box')
   obj((-.7,0,z+.53),(3.57-k,1.52-k*.34,.45),dark,'box')
  obj((-1,0,3),(3,1.5,.13),white,'box')
  for s in [-1,1]:
   for k in range(2):
    for x in [-3.7,-2.5,-1.3,-.1,1.1,2.3]:
     if k and abs(x+.7)>2.5:continue
     rod((x,s*(1.52-k*.34),1.21+k*.97),(x-.22,s*(1.52-k*.34),1.98+k*.97),.033,white)
   for x in range(-4,5):obj((x,1.95*s,.41),(.17,.065,.072),dark)
  obj((-.52,0,3.29),(.38,.39,.23),white)
  rod((-1,0,3),(-1,0,4.7),.07,white)
  for s in [-1,1]:
   for i in range(-5,6):rod((i,s*1.83,.48),(i,s*1.83,1.38),.031,white)
   rod((-5,s*1.83,1.38),(5,s*1.83,1.38),.035,white)
 if name=='ski':
  obj((-.19,0,.31),(.71,.25,.18),dark);rod((.45,0,.21),(.36,0,.79),.08,dark);rod((.36,-.34,.8),(.36,.34,.8),.05,dark)
 finish(name)
b.ops.object.select_all(action='SELECT')
for o in b.context.scene.objects:o.hide_set(False)
b.ops.wm.save_as_mainfile(filepath=os.getcwd()+'/blender/details.blend')
for coast in (True,False):
 for o in b.context.scene.objects:o.select_set((o.name in ('yacht','ski','board','lounger','crab'))==coast)
 name='details' if coast else 'marine'
 b.ops.export_scene.gltf(filepath=os.getcwd()+'/public/'+name+'.glb',use_selection=True,export_texcoords=False)
