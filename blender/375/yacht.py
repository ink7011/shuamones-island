original=legacy('yacht')
plating=original['plating'];curve=original['curve'];navy=original['navy']
layer('Deckhouse')
for s in (-1,1):
 for x,y,w,d in [(-4.62,5.79,28.21,9.34),(-1.77,8.76,21.86,7.99)]:
  path=[(u,y-.071,z) for u,z in rim(x,0,w+.013,d+.013,2.36,0,15)]
  if s==1:tube(path+path[:1],.021,chrome)
  # Curved aft glazing returns and bridge wing stanchions
  for i in range(6):
   u=x-w/2+1.4+i*1.49
   box(u+.744,y+.71,s*(d/2-.29),1.417,.86,.013,glass)
   cyl(u,y+.228,s*(d/2-.29),.072,.081,chrome,n=10)
  rod((x-w*.5+1.41,y+1.225,s*(d/2-.29)),(x-w*.5+10.33,y+1.225,s*(d/2-.29)),.038,oak)
 # Tapered quarterlight recesses follow the plated hull.
 for start,stop in [(-18.66,-17.65),(13.02,16.48)]:
  pts=[]
  for u,r in plating:
   if start<=u<=stop:pts.append((u,r))
  if len(pts)<2:continue
  rings=[]
  for j,(x,w) in enumerate(pts):
   f=j/(len(pts)-1)
   z=s*(w*.999+.015)
   ring=[(x,1.77+curve(x)*.65,z),(x,1.68-.42*sin(pi*f*.98)+curve(x)*.56,z)]
   rings.append(ring)
  put(sum(rings,[]),[(j,j+1,j+3,j+2) for j in range(0,len(pts)*2-2,2)],navy)
  tube([r[0] for r in rings],.019,chrome)
 for j in range(9):
  x=-18.1+j*.28
  rod((x,2.41,4.86*s),(x+.16,2.41,4.86*s),.023,lamp)
layer('In_Marquetry')
for j in range(15):
 box(-3.35,2.646,-2.38+j*.34,16.1,.012,.329,oak if j%3 else wood,.014)
