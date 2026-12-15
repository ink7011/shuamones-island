import bpy as b, math, os
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color,m,r):
 a=b.data.materials.new(name);a.diffuse_color=(*color,1);a.metallic=m;a.roughness=r;return a
steel=mat('Brushed nickel',(.52,.48,.39),.72,.29)
ebony=mat('Graphite',(.034,.028,.023),.46,.29)
walnut=mat('Walnut burl',(.21,.065,.025),0,.38)
amber=mat('Warm dial',(.93,.59,.23),.1,.34)
def finish(m,r):
 o=b.context.object;o.data.materials.append(m)
 if r:
  v=o.modifiers.new('Rolled edge','BEVEL');v.width=r;v.segments=3
 return o
def slab(x,y,z,w,h,d,m,r=.001):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(m,r)
def dial(x,y,z,r,h,m):
 b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,-z,y));return finish(m,.0006)
for i in range(5):dial(-.054,-.032+i*.005,0,.1695,.002,steel)
slab(.21,-.038,.057,.105,.004,.24,steel,.002)
for z,r in [(.104,.024),(.013,.013)]:
 dial(.22,-.034,z,r+.003,.005,ebony);dial(.22,-.022,z,r,.02,steel)
 slab(.22,-.0118,z-r*.67,.0016,.0005,r*.55,ebony,0)
for i in range(19):
 a=(i-9)*.175
 slab(.22+.033*math.sin(a),-.0358,.104-.033*math.cos(a),.001,.0005,.004,ebony,0).rotation_euler.z=-a
slab(0,-.085,.216,.555,.062,.006,walnut,.002)
slab(0,-.083,.22,.099,.048,.008,ebony)
slab(0,-.083,.224,.087,.036,.001,amber,0)
for i in range(23):
 a=(i-11)*.081
 slab(.046*math.sin(a),-.119+.046*math.cos(a),.225,.001,.005,.0007,ebony,0).rotation_euler.y=a
slab(.004,-.085,.226,.001,.023,.001,ebony,0).rotation_euler.y=.35
for x in [-.22,.15,.22]:
 o=dial(x,-.085,.23,.014,.022,steel);o.rotation_euler.x=math.pi/2
for x in [-.23,.23]:
 slab(x,-.038,-.202,.05,.024,.025,steel)
for y in [.004,.011,.018]:dial(.177,y,-.12,.0265,.002,steel)
for o in b.context.scene.objects:o.select_set(True)
b.ops.object.convert(target='MESH');b.ops.object.join()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/384/Phono.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('public/hero/Phono.glb'),export_format='GLB')
