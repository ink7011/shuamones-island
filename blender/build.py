import bpy as b, random, os
from math import pi
root=os.getcwd()
random.seed(41)
b.ops.wm.read_factory_settings(use_empty=True)
def block(x,y,z,w,d,h,color,a=0):
 b.ops.mesh.primitive_cube_add(location=(x,y,z),rotation=(a,0,0))
 o=b.context.object
 o.scale=(w/2,d/2,h/2)
 m=b.data.materials.get(color) or b.data.materials.new(color)
 m.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(color))+(1,)
 m.use_nodes=True
 m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
 o.data.materials.append(m)
def save(name):
 b.ops.object.select_all(action='SELECT')
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 b.ops.object.join()
 o=b.context.object
 o.name=name
 b.ops.export_scene.gltf(filepath=root+'/public/'+name+'.glb',use_selection=True,export_tangents=False)
 o.hide_set(True)
b.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
for v in b.context.object.data.vertices:
 v.co*=random.uniform(.8,1.17)
 v.co.z*=.76
bare='--bare' in __import__('sys').argv
if bare:b.ops.object.delete()
else:save('basalt')
cream='fff2d2'
wood='754735'
glass='215162'
for i,c in enumerate(['f8b078','86cebe','f5e4c5']):
 for j in range(1+i%2):
  z=j*4
  block(0,0,z-.28,12,9,.74,'948371')
  block(0,4.4,z+2,12,.2,4,c)
  for side in [-1,1]:
   block(side*5.9,0,z+2,.2,9,4,c)
   block(side*2,-4.4,z+2,.32,.22,4,wood)
   for k in range(8):block(side*5.8,-4.56,z+.36+k*.42,.36,.14,.38,wood)
  block(0,0,z+3.96,12,9,.14,cream)
  block(0,-4.44,z+3.6,12,.22,.8,c)
  if not bare:
   block(0,2,z+.55,4,1.5,.8,'edc998')
   block(0,2.64,z+1,4,.24,1,cream)
   block(0,-1,z+.66,3,1.1,.13,wood)
   for x in [-1.3,1.3]:block(x,-1,z+.32,.13,.14,.65,wood)
  for x in [-4,0,4]:
   if not bare:
    block(x,0,z+3.5,.08,.08,.75,wood)
    block(x,0,z+3,.72,.68,.35,'ffbc50')
   for u in [-1.86,1.86]:block(x+u,-4.5,z+1.65,.18,.26,3.3,cream)
   if not bare or x!=0:block(x,-4.54,z+1.65,.07,.12,3.3,wood)
   block(x,-4.54,z+2.8,3.7,.12,.08,wood)
   if x==0 and not bare:block(.25,-4.65,z+1.4,.055,.07,.56,'ffbd59')
  for k in range(30):block(k*.41-6,-5.48,z+.18,.39,1.98,.055,'ac7047')
  block(0,-.9,z,13,11.5,.32,cream)
  for s in [1]:
   for x in [-4,0,4]:
    block(x,s*4.52,z+1.6,2.6,.18,2.9,cream)
    block(x,s*4.64,z+1.6,2.26,.1,2.65,glass)
    block(x,s*4.72,z+1.6,.09,.1,2.65,wood)
   for y in [-2,2]:
    block(s*6,y,z+2,.15,2,1.8,glass)
  for x in [-6,-2,2,6]:block(x,-6.3,z+2,.24,.24,4,cream)
  block(0,-5.55,z+4,13,3,.22,wood,-.12)
  if not j and not bare:
   for x in [-4,4]:
    block(x,-5.48,z+.62,1.25,.65,.12,wood)
    block(x,-5.48,z+.76,1.18,.64,.16,cream)
    block(x,-5.2,z+1,1.2,.12,.59,wood)
    for dx in [-.5,.5]:block(x+dx,-5.5,z+.4,.13,.38,.48,wood)
  if j:
   block(0,-6.3,z+1,12,.14,.14,wood)
   for k in range(40):block(-6+k*.3,-6.3,z+.5,.07,.07,1,cream)
 z+=4
 for s in [-1,1]:
  block(0,s*2.7,z+.9,13.8,5.9,.32,['ae4933','347879','bf6842'][i],-s*.31)
  for k in range(35):block(k*.39-6.6,s*2.7,z+1.07,.06,5.85,.07,wood,-s*.31)
 for k in range(12):block(0,0,z+k*.14,12,10-k*.81,.15,c)
 save(('town' if bare else 'villa')+str(i))
b.ops.wm.save_as_mainfile(filepath=root+('/blender/town.blend' if bare else '/blender/coast.blend'))
