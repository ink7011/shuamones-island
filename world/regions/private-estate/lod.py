"""Export the exterior silhouette only, without changing the authoring files."""
import bpy as B, bmesh, os
for asset in ('villa','yacht'):
 path=os.path.join(os.path.dirname(__file__),asset)
 B.ops.wm.open_mainfile(filepath=path+'.blend')
 B.ops.object.select_all(action='DESELECT')
 for obj in B.context.scene.objects:
  if obj.type!='MESH' or obj.name.startswith('In_'):continue
  bm=bmesh.new();bm.from_mesh(obj.data)
  discard=[]
  for v in bm.verts:
   if v.tag:continue
   v.tag=True;part=[v]
   for u in part:
    for e in u.link_edges:
     w=e.other_vert(u)
     if not w.tag:w.tag=True;part.append(w)
   if sum(f.calc_area() for f in {f for u in part for f in u.link_faces})<4:discard.extend(part)
  bmesh.ops.delete(bm,geom=discard,context='VERTS')
  if bm.verts:
   bm.to_mesh(obj.data);obj.select_set(True)
  bm.free()
 B.ops.export_scene.gltf(filepath=path+'-far.glb',use_selection=True,export_texcoords=False,export_tangents=False)
