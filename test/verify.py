# Independent check: exact rational integration with sympy, written without reference to model.js internals.
import json, re, sympy as sp
x=sp.symbols('x'); D=json.load(open('test/dump.json'))
def ex(t): t=t.replace('\u2212','-'); t=re.sub(r'(\d)x',r'\1*x',t); return sp.sympify(t,rational=True)
R=sp.Rational; memo={}; bad=0; n=0
def I(e,a,b): return sp.integrate(sp.expand(e),(x,a,b))
def true(g,d=None):
    d=g['d'] if d is None else d; k=(g['wt'],g['wb'],g['h'],d)
    if k not in memo:
        wt,wb,h=map(lambda q:R(str(q)),(g['wt'],g['wb'],g['h'])); memo[k]=9800*I((d+x)*(wt+(wb-wt)*x/h),0,h)
    return memo[k]
for v in D:
    g=v['g']; F=true(g); T=lambda p,q: abs(float(p)-q)<=1e-6*max(1,abs(q))
    ok=T(F,v['F']) and T(true(g,g['d']+v['r'])/F,v['f'])
    wt,wb,h=(R(str(g[k])) for k in('wt','wb','h')); ok&=T(9800*(g['d']+h/2)*h*(wt+wb)/2,v['mid'])
    for s,w,a,b in v['keys'].values(): ok&=(9800*I(ex(s)*ex(w),R(str(a)),R(str(b)))==F)
    s,w,a,b=v['sh']; q=9800*I(ex(s)*ex(w),R(str(a)),R(str(b)))/true(v['g2']); ok&=T(q,v['ratio']) and v['effect']==('match' if q==1 else 'under' if q<1 else 'over') and ((q==1)==(v['err']=='ok'))
    n+=1; bad+=not ok
print('versions checked',n,'mismatches',bad)
