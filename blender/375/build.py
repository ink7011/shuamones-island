"""blender -b -t 4 -P blender/375/build.py -- X01"""
import sys,os
from pathlib import Path
src=Path(__file__).resolve().parent
root=src.parents[1]
sys.path.insert(0,str(root/'blender'))
import studio as st
from studio import *
name=sys.argv[-1]
base=root/'world/regions/private-estate'
def tube(points,r,m,n=8):
 for a,b in zip(points,points[1:]):rod(a,b,r,m,n=n)
def sweep(path,sections,m):
 loft([[path(x,y,z) for y,z in pts] for x,pts in sections],m,True)
def seal(loop,m):
 put(loop,[tuple(range(len(loop)))],m)
def torus(x,y,z,r,t,m,N=48,n=7,vertical=False):
 vs=[]
 for i in range(N):
  a=tau*i/N
  for j in range(n):
   q=tau*j/n;u=(r+t*cos(q))*cos(a);v=(r+t*cos(q))*sin(a);w=t*sin(q)
   vs.append((x+u,y+w,z+v) if vertical else (x+u,y+v,z+w))
 put(vs,[(i*n+j,((i+1)%N)*n+j,((i+1)%N)*n+(j+1)%n,i*n+(j+1)%n) for i in range(N) for j in range(n)],m,True)
def legacy(asset):
 p=base/(asset+'.py')
 state=dict(__file__=str(p))
 exec(compile(p.read_text().rsplit('\noutput(',1)[0],str(p),'exec'),state)
 return state
def finish():
 B.context.scene.name='Island_'+name
 # Per-face metric box coordinates for tileable surfaces, no baked lightmaps.
 import numpy as np
 for o in B.context.scene.objects:
  if o.type!='MESH':continue
  mesh=o.data;mesh.validate()
  bm=bmesh.new();bm.from_mesh(mesh);
  if name=='AIR01':bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
  mesh.update()
  co=np.empty(len(mesh.vertices)*3,'f');mesh.vertices.foreach_get('co',co)
  ids=np.empty(len(mesh.loops),'i');mesh.loops.foreach_get('vertex_index',ids)
  ns=np.empty(len(mesh.polygons)*3,'f');mesh.polygons.foreach_get('normal',ns)
  counts=np.empty(len(mesh.polygons),'i');mesh.polygons.foreach_get('loop_total',counts)
  axis=np.repeat(abs(ns.reshape(-1,3)).argmax(axis=1),counts)
  uv=co.reshape(-1,3)[ids][np.arange(len(ids))[:,None],(axis[:,None]+[1,2])%3]
  mesh.uv_layers.new(name='Metric').data.foreach_set('uv',uv.astype('f').ravel())
  print('QA375',o.name,len(ids)-2*len(counts))
if name=='X01-candidate':file='provence'
elif name in ('X01','X02'):file='cars'
else:file=name
exec(compile((src/(file+'.py')).read_text(),file,'exec'))
program=(root/'blender/studio.py').read_text().split('def output(path,split=False):')[1]
program=program.replace(" B.ops.wm.save_as_mainfile", " finish()\n B.ops.wm.save_as_mainfile").replace("path+suffix+'.glb'","str(root/'public/hero'/Path(path).stem)+suffix+'.glb'").replace('export_texcoords=False','export_texcoords=True,export_yup=True')
exec('def save(path,split=False):'+program)
save(str(src/name),name in ('villa','yacht'))
