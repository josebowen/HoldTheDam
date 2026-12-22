from PIL import Image; import glob
for t,w,h,c,m in(('desk',800,450,2,6),('phone',312,675,6,12)):
    f=sorted(glob.glob(f'test/out/{t}_*.jpg'))
    for k in range(0,len(f),m):
        g=f[k:k+m]; r=-(-len(g)//c); S=Image.new('RGB',(w*c,h*r),'white')
        for i,x in enumerate(g): S.paste(Image.open(x).resize((w,h),1),(i%c*w,i//c*h))
        S.save(f'test/out/sheet_{t}_{k:02d}.png')
