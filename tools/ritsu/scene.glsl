#version 300 es
precision highp float;
// 国の風景。S:0熾野 1澪の海 2翔ける原 3累ねの峡 4空の座 5師の庵　Q:鎮まり(0〜1)　X:音叉の位置
out vec4 O;uniform vec2 R;uniform int S;uniform float Q,X,M;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s;}
float web(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
float ridge(float x,float s,float f){return fb(vec2(x*f+s*13.7,s*3.1));}
// 律柱：大きな音叉。p:根元を原点、h:高さ
float fork(vec2 p,float h){p/=h;float w=.105;float px=abs(p.x);float d;float yb=.42;float th=mix(.034,.023,sat((p.y-yb)/.58));
 float pr=max(abs(px-w)-th,max(yb-.03-p.y,p.y-1.));float ar=max(abs(length(p-vec2(0,yb))-w)-.034,p.y-yb);float st=max(abs(p.x)-mix(.052,.030,sat(p.y/.3)),max(-p.y-.2,p.y-(yb-w+.01)));d=min(min(pr,ar),st);return d*h;}
float stars(vec2 u,float d){vec2 p=u*d;vec2 i=floor(p),f=fract(p)-.5;vec2 o=(h2(i)-.5)*.7;float b=h1(i+4.);return smoothstep(.09*b+.02,.0,length(f-o))*step(.62,b)*(.4+.6*b);}
vec3 forkLit(vec3 c,vec2 p,float h,vec3 body,vec3 rim,float side){float d=fork(p,h);float a=smoothstep(.0035,-.0035,d);float e=fork(p+vec2(side*.010*h,0.),h);float r=smoothstep(-.002,.010*h,e)*a;vec3 b=body*(.8+.4*fb(p*vec2(18.,5.)/h));return mix(c,mix(b,rim,r),a);}
vec3 S0(vec2 u){float yh=-.14;vec2 v0=vec2(M,0.);
 vec3 top=mix(vec3(.085,.018,.035),vec3(.13,.20,.40),Q),mid=mix(vec3(.50,.085,.035),vec3(.72,.56,.62),Q),hor=mix(vec3(1.,.47,.10),vec3(1.,.86,.66),Q);
 float y=u.y-yh;vec3 c=mix(hor,mid,smoothstep(0.,.45,y));c=mix(c,top,smoothstep(.25,1.05,y));
 float sm=fb(u*vec2(1.5,2.6)+vec2(3.,1.)+.7*fb(u*2.3));c=mix(c,mix(vec3(.10,.025,.03),vec3(.95,.80,.78),Q),smoothstep(.45,.85,sm)*.62*smoothstep(0.,.4,y));
 // 火の山
 vec2 p=u-v0;float H=.78,W=.95;float ax=abs(p.x);float prof=yh+H*pow(max(0.,1.-max(0.,ax-.055)/W),2.3)+.030*(ridge(p.x,2.,7.)-.5)*smoothstep(.02,.3,ax);float cr=yh+H;
 vec2 g=p-vec2(0.,cr);float gl=exp(-length(g*vec2(1.1,.8))*3.0);c+=mix(vec3(1.,.40,.07),vec3(.25,.16,.1),Q)*gl*mix(1.25,.35,Q);
 float pw=.07+.34*max(0.,g.y);float pl=fb(vec2(g.x*3./(1.+g.y*1.5),g.y*2.4)+vec2(5.,0.)+.9*fb(g*4.));float pm=smoothstep(pw,pw*.35,abs(g.x+.16*(pl-.5)+.12*g.y))*smoothstep(-.02,.06,g.y);vec3 pc=mix(vec3(.06,.018,.022),vec3(1.,.42,.08),sat(exp(-g.y*3.4)*1.15+.5*pow(pl,3.)));c=mix(c,mix(pc,vec3(.93,.88,.88),Q),pm*(.90-.55*Q));
 float fo=smoothstep(.10,.0,abs(g.x+.03*sin(g.y*22.))*(1.+3.*g.y))*exp(-max(0.,g.y)*6.5)*step(0.,g.y);c+=vec3(1.,.62,.20)*fo*1.1*(1.-Q);
 float far=yh+.10+.16*ridge(u.x,9.,1.6)-.06;c=mix(c,mix(vec3(.30,.05,.03),vec3(.60,.50,.58),Q),smoothstep(.004,-.004,u.y-far)*.85);
 float mm=smoothstep(.004,-.004,u.y-prof);float sh=fb(vec2(p.x*7.,p.y*3.)+vec2(p.y*2.*sign(p.x),0.));vec3 rock=mix(vec3(.055,.018,.020),vec3(.24,.21,.28),Q)*(.5+sh);
 float lv=0.;for(int i=0;i<4;i++){float fi=float(i);float t=(cr-u.y);float cx=(fi-1.4)*.33*t*(1.+.4*t)+.035*sin(t*17.+fi*2.)+.05*(ns(vec2(t*9.,fi*5.))-.5);float wd=.006+.016*t*h1(vec2(fi,2.));lv+=smoothstep(wd+.012,wd*.3,abs(p.x-cx))*smoothstep(.0,.02,t);lv+=.35*exp(-abs(p.x-cx)*26.)*smoothstep(0.,.02,t);}
 rock+=mix(vec3(1.,.38,.05),vec3(.35,.12,.05),Q)*min(lv,1.3)*mix(1.,.25,Q);c=mix(c,rock,mm);
 // 熾の野
 if(u.y<yh+.012*(ridge(u.x,4.,5.)-.5)){float d=yh-u.y+.012;float z=.30/d;vec2 q=vec2((u.x-.1)*z*1.55,z*2.0);q+=.35*vec2(fb(q*.7),fb(q*.7+5.));float e=web(q);float e2=web(q*2.7+3.);float fog=exp(-z*.16);float ck=pow(1.-smoothstep(0.,.17,e),2.2)+.45*pow(1.-smoothstep(0.,.12,e2),2.);
  vec3 cr2=mix(vec3(.050,.016,.018),vec3(.19,.15,.17),Q)*(.55+.9*fb(q*3.));vec3 la=mix(vec3(1.,.33,.03),vec3(1.,.80,.30),ck*.7);float hot=mix(1.,.10,Q);vec3 gr=cr2+la*ck*(.55+.6*fb(q*.35+8.))*1.25*hot+vec3(.9,.22,.03)*exp(-e*5.)*.34*hot;gr+=mix(vec3(0),vec3(.10,.22,.10),Q)*smoothstep(.52,.7,fb(q*1.4))*(1.-ck);c=mix(mix(hor*.75,vec3(.85,.72,.66),Q),gr,sat(fog*1.15));}
 c=forkLit(c,u-vec2(X,-.62),1.32,mix(vec3(.060,.022,.026),vec3(.20,.17,.20),Q),mix(vec3(1.,.50,.14),vec3(1.,.90,.72),Q),sign(M-X));
 float gy=-.60+.05*(ridge(u.x,6.,3.)-.5)-.30*smoothstep(.34,.9,abs(u.x-X));c=mix(c,mix(vec3(.030,.010,.013),vec3(.11,.10,.11),Q)*(.6+.8*fb(u*9.)),smoothstep(.004,-.004,u.y-gy));
 for(int i=0;i<3;i++){float k=5.+4.*float(i);vec2 e=u*k+vec2(0.,float(i)*3.);c+=vec3(1.,.55,.16)*smoothstep(.075,.0,length(fract(e)-.5-(h2(floor(e))-.5)*.8))*step(.80,h1(floor(e)+float(i)))*(1.-Q)*.95;}return c;}
vec3 S1(vec2 u){float yh=-.06;vec2 m=vec2(M+.08,.50);float y=u.y-yh;vec3 c=mix(vec3(.16,.42,.72),vec3(.022,.075,.27),smoothstep(0.,.55,y));c=mix(c,vec3(.006,.018,.095),smoothstep(.35,1.1,y));
 float r=length(u-m);c+=vec3(.45,.68,1.)*(.55*exp(-r*3.)+.10/(r*r*26.+.3));c+=vec3(.9,.95,1.)*stars(u+3.,17.)*smoothstep(.15,.6,y)*.8;float mr=.20;float md=smoothstep(mr+.003,mr-.003,r);vec3 mo=vec3(.94,.97,1.)*(.86+.20*fb(u*7.+2.));c=mix(c,mo,md);
 float cl=fb(u*vec2(1.3,5.)+vec2(2.,7.));c=mix(c,vec3(.25,.47,.78),smoothstep(.56,.80,cl)*.55*smoothstep(0.,.2,y)*smoothstep(.9,.3,y));
 float i1=yh+.055*pow(max(0.,1.-abs(u.x-M-.55)/.55),.8)*(1.+ridge(u.x,3.,6.));c=mix(c,vec3(.035,.115,.30),step(u.y,i1)*step(yh,u.y));
 if(u.y<yh){float d=yh-u.y+.004;float z=.22/d;vec2 q=vec2(u.x*z*2.,z*7.);float wv=fb(q*vec2(.8,1.)+vec2(0.,2.))-.5;vec2 ru=vec2(u.x+wv*.13*d*6.*.25,2.*yh-u.y+wv*.10);float ry=ru.y-yh;vec3 s=mix(vec3(.11,.34,.64),vec3(.008,.045,.19),smoothstep(0.,.75,d));
  float mx=abs(u.x-m.x);float gw=.05+.30*d;float gl=smoothstep(gw*1.6,gw*.1,mx+.05*wv);float st=smoothstep(.50,.66,fb(vec2(u.x*z*3.,z*16.)+5.));s+=vec3(.72,.88,1.)*gl*st*(1.15-.5*d);s+=vec3(.25,.55,.95)*smoothstep(.62,.72,fb(vec2(u.x*z*1.6,z*11.)+9.))*.30;c=s;
  vec2 fp=vec2(u.x-X+wv*.035,(2.*yh-.30)-u.y);// 映る音叉
  float fd=fork(vec2(u.x-X+(wv)*.05*(1.+d*2.),-(u.y+.34)),.95);c=mix(c,vec3(.010,.040,.15),smoothstep(.020,-.010,fd)*step(u.y,-.345)*.50*smoothstep(-1.05,-.36,u.y));}
 if(u.y>-.345+.006*sin(u.x*90.))c=forkLit(c,u-vec2(X,-.40),1.22,vec3(.018,.050,.150),vec3(.70,.86,1.),sign(M-X));c+=vec3(.75,.92,1.)*exp(-length((u-vec2(X,-.347))*vec2(7.,60.))*1.2)*.7;
 float rg=abs(length((u-vec2(X,-.345))*vec2(1.,5.5))-.17);c+=vec3(.6,.85,1.)*smoothstep(.030,.0,rg)*step(u.y,yh)*.55;rg=abs(length((u-vec2(X,-.35))*vec2(1.,5.5))-.30);c+=vec3(.5,.78,1.)*smoothstep(.030,.0,rg)*step(u.y,yh)*.28;return c;}
vec3 S2(vec2 u){float yh=-.10;float y=u.y-yh;vec3 c=mix(vec3(.985,.995,.965),vec3(.56,.86,.83),smoothstep(-.1,.75,y));c=mix(c,vec3(.17,.58,.60),smoothstep(.45,1.25,y));vec2 m=vec2(M,.34);c+=vec3(1.,.97,.85)*.55*exp(-length(u-m)*2.6);c=mix(c,vec3(1.,1.,.97),smoothstep(.125,.118,length(u-m)));
 // 風の帯
 for(int i=0;i<7;i++){float fi=float(i);float yy=.20+.115*fi+.10*sin(u.x*(1.5+.2*fi)+fi*1.9)+.035*sin(u.x*4.1+fi);float w=.0035+.011*pow(.5+.5*sin(u.x*1.6+fi*2.4),3.);float d=abs(u.y-yy);c=mix(c,i%2==0?vec3(1.):vec3(.05,.45,.45),smoothstep(w+.003,w-.001,d)*(.30+.55*pow(.5+.5*sin(u.x*1.6+fi*2.4),2.)));}
 // 雲の海
 for(int i=0;i<6;i++){float fi=float(i);float b=yh+.10-.155*fi;float k=1.1+.42*fi;float n=ns(vec2(u.x*k+fi*7.3,fi*2.));float t=b+.16*(n-.5);for(int q=0;q<4;q++){float w=3.2*exp2(float(q))*(.7+.13*fi);float cx=u.x*w+fi*3.7+float(q)*1.9;float id=floor(cx);float pf=fract(cx)-.5;t+=(.075/exp2(float(q)*.85))*sqrt(max(0.,1.-3.4*pf*pf))*(.35+.9*h1(vec2(id,fi+float(q)*5.)));}float bil=fb(vec2(u.x*k*2.6+fi*3.,u.y*k*3.4));float ts=b+.16*(n-.5)+.045;float a=smoothstep(.006,-.008,u.y-t);float dp=sat((mix(ts,t,.45)-u.y)/.26+.55*(bil-.5));vec3 cc=mix(vec3(1.),vec3(.63,.85,.84)-.035*fi,pow(dp,.75));cc=mix(cc,vec3(.82,.95,.93),.55-.1*fi);cc+=.10*(bil-.5);c=mix(c,cc,a);
  if(i==2){float gy=-.215+.030*(ridge(u.x,6.,5.)-.5)-.10*smoothstep(.16,.34,abs(u.x-X));float cl=abs(u.x-X)-(.31+.10*(ridge(u.y,3.,7.)-.5));float body=max(u.y-gy,cl+max(0.,(gy-u.y))*.55);float am=smoothstep(.004,-.004,body);vec3 ro=mix(vec3(.13,.36,.35),vec3(.30,.60,.56),fb(vec2(u.x*9.,u.y*3.)));ro=mix(ro,vec3(.56,.82,.60),smoothstep(-.020,-.008,u.y-gy));c=mix(c,ro,am);c=forkLit(c,u-vec2(X,-.235),1.10,vec3(.060,.25,.26),vec3(.97,1.,.97),sign(M-X));
   // 結ばれた布
   for(int j=0;j<3;j++){float fj=float(j);vec2 o=u-vec2(X+(fj==1.?.122:-.122),.66-.13*fj);float sg=1.;float xx=o.x*sg;float yy=.045*sin(xx*13.+fj*2.)*xx*3.-.16*xx;float w=.017*(1.-xx*1.6);c=mix(c,fj==1.?vec3(1.):vec3(.03,.42,.42),smoothstep(.004,-.002,abs(o.y-yy)-w)*step(0.,xx)*step(xx,.52));}}}
 return c;}
vec3 strata(vec2 p,float dk){float l=p.y*13.+1.3*fb(vec2(p.x*1.1,p.y*1.5+3.))+.25*fb(p*9.);float b=floor(l),f=fract(l);float t=h1(vec2(b,3.));vec3 c=mix(vec3(.23,.115,.055),vec3(.50,.28,.14),t);c=mix(c,vec3(.82,.58,.32),step(.62,h1(vec2(b,9.)))*.85);c*=.80+.45*ns(vec2(p.x*7.,p.y*1.2));c*=.70+.55*fb(vec2(p.x*9.,l*4.));return c*(.62+.38*smoothstep(0.,.10,f)*smoothstep(1.,.9,f))*dk;}
vec3 S3(vec2 u){vec3 c=mix(vec3(1.,.93,.74),vec3(.93,.70,.40),smoothstep(-.1,.9,u.y));c=mix(c,vec3(.62,.36,.18),smoothstep(.7,1.4,u.y));vec2 m=vec2(M+.10,.46);c+=vec3(1.,.95,.75)*.5*exp(-length(u-m)*2.4);c=mix(c,vec3(1.,.985,.92),smoothstep(.150,.144,length(u-m)));
 for(int i=0;i<5;i++){float fi=float(i);float gap=mix(.16,.62,fi/4.)*(.9+.1*fi)+.0;float sd=u.x-M-.06;float side=sd<0.?0.:1.;float sx=abs(sd);float wob=.10*(ridge(u.y+fi*2.+side*9.,fi+2.,2.2)-.5)+.05*floor(4.*ns(vec2(u.y*3.+fi+side*5.,fi)))*.5;float edge=gap+wob-.16*(u.y+.2)*(-1.);float topy=mix(.30,1.15,fi/4.)+.15*(ridge(floor((u.x+fi)*6.)/6.,fi+side,2.)-.5);float a=smoothstep(.003,-.003,edge-sx)*smoothstep(.003,-.003,u.y-topy);float fog=1.-fi/4.;vec3 s=strata(u*vec2(1.,mix(1.5,.9,fi/4.))+vec2(fi*3.,fi*.37),mix(1.15,.62,fi/4.));s=mix(s,vec3(.98,.82,.56),fog*.66);float lit=smoothstep(.0,.22,sx-edge);s=mix(s*1.25+vec3(.12,.08,.03),s*.72,lit);c=mix(c,s,a);}
 float fl=-.42-.10*smoothstep(0.,.9,abs(u.x-M-.06));if(u.y<fl){float d=fl-u.y+.02;float z=.2/d;vec2 q=vec2(u.x*z*2.,z*3.);vec3 g=mix(vec3(.80,.56,.30),vec3(.30,.16,.08),smoothstep(0.,.55,d));g*=.72+.55*fb(q*2.);float ln=smoothstep(.06,.0,abs(fract(fb(q*.5)*9.)-.5)-.42);g=mix(g,vec3(.20,.10,.05),.28*ln);c=mix(vec3(.93,.72,.43),g,smoothstep(0.,.10,d));float sh=smoothstep(.10,.0,abs((u.x-X)+ (u.y+.5)*(-.55)*sign(X+.001)));c*=1.-.42*sh*smoothstep(.0,.06,d);}
 {vec2 p=u-vec2(X,-.56);float h=1.30;float d=fork(p,h);float a=smoothstep(.0035,-.0035,d);vec3 b=vec3(.155,.075,.036)*(.75+.6*fb(p*vec2(16.,4.)));float e=fork(p+vec2(sign(M-X)*.013*h,0.),h);b=mix(b,vec3(1.,.90,.66),smoothstep(-.002,.010*h,e)*.95);c=mix(c,b,a);}
 float n=fb(u*vec2(2.,1.2)+4.);c+=vec3(1.,.85,.55)*.10*smoothstep(.45,.8,n)*smoothstep(.5,-.5,u.y);return c;}
vec3 S4(vec2 u){vec2 m=vec2(M,.20);vec2 p=u-m;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(.020,.018,.028);float tw=1.9/(r+.35);float aa=a+tw;float n=fb(vec2(cos(aa),sin(aa))*1.5+r*2.1);float f=pow(1.-abs(2.*fb(vec2(cos(aa),sin(aa))*3.+vec2(r*3.,n*2.))-1.),4.);
 float t=fract((a-PI/4.)/(2.*PI)+r*.10+.02*n)*4.;vec3 e0=vec3(1.,.40,.06),e1=vec3(.78,1.,.95),e2=vec3(.12,.42,1.),e3=vec3(.80,.56,.28);vec3 e=mix(e0,e1,smoothstep(.7,1.3,t));e=mix(e,e2,smoothstep(1.7,2.3,t));e=mix(e,e3,smoothstep(2.7,3.3,t));e=mix(e,e0,smoothstep(3.7,4.,t));
 c+=e*f*(.15+1.1*exp(-abs(r-.62)*2.4))*smoothstep(.28,.42,r);c+=e*.34*exp(-abs(r-.34)*7.)*smoothstep(.27,.34,r);c+=vec3(1.)*exp(-abs(r-.302)*70.)*.95+vec3(1.,.95,.9)*.28*exp(-abs(r-.30)*12.);c=mix(c,vec3(.002),smoothstep(.302,.296,r));
 float yh=-.52;if(u.y<yh){float d=yh-u.y;vec2 q=vec2(u.x,2.*yh-u.y);q.x+=.02*sin(q.y*70.+fb(u*6.)*6.)*d*3.;vec2 pp=q-m;float rr=length(pp),ab=atan(pp.y,pp.x)+1.9/(length(pp)+.35);float ff=pow(1.-abs(2.*fb(vec2(cos(ab),sin(ab))*3.+vec2(rr*3.,1.))-1.),4.);c=vec3(.018,.016,.026)+e*ff*.30*exp(-abs(rr-.62)*2.4)+vec3(1.)*exp(-abs(rr-.30)*40.)*.32;c*=exp(-d*1.6);}
 c=mix(c,vec3(.45),.35*smoothstep(.003,.0,abs(u.y-yh))*exp(-abs(u.x-m.x)*1.5));c=forkLit(c,u-vec2(X,-.60),.92,vec3(.030,.028,.036),vec3(.86,.86,.90),sign(M-X));return c;}
vec3 S5(vec2 u){float yh=-.20;float y=u.y-yh;vec3 c=mix(vec3(.46,.50,.62),vec3(.10,.13,.27),smoothstep(0.,.5,y));c=mix(c,vec3(.022,.028,.085),smoothstep(.3,1.15,y));c+=vec3(.95,.97,1.)*stars(u+1.,15.)*smoothstep(.12,.5,y)*.95+vec3(.8,.9,1.)*stars(u+7.,31.)*smoothstep(.2,.6,y)*.55;
 vec2 g[4];g[0]=vec2(-.78,0.);g[1]=vec2(-.30,0.);g[2]=vec2(.24,0.);g[3]=vec2(.72,0.);vec3 k0=vec3(1.,.36,.05),k1=vec3(.10,.40,1.),k2=vec3(.72,1.,.94),k3=vec3(.90,.62,.28);
 float sc=min(1.,R.x/R.y*.9);for(int i=0;i<4;i++){vec2 q=u-vec2(g[i].x*sc,yh);vec3 k=i==0?k0:i==1?k1:i==2?k2:k3;c+=k*(.75*exp(-length(q*vec2(1.5,2.1))*5.2)+.40*exp(-abs(q.x)*30.)*exp(-max(0.,q.y)*2.3));}
 float bx=u.x-.0;float bw=.018+.12*pow(sat(y/1.3),1.7);float bs=smoothstep(bw,bw*.2,abs(bx+.04*sin(y*6.)+.05*(fb(u*4.)-.5)))*step(0.,y);c=mix(c,vec3(.010,.010,.020),bs*.92);
 for(int i=0;i<4;i++){float fi=float(i);float t=yh-.02-.10*fi+.15*(ridge(u.x,fi+11.,1.2+.5*fi)-.45);c=mix(c,mix(vec3(.28,.32,.45),vec3(.045,.055,.115),fi/3.),smoothstep(.004,-.004,u.y-t));c=mix(c,vec3(.44,.48,.60),.30*(1.-fi/3.)*smoothstep(.10,-.16,u.y-t)*step(u.y,t));}
 float sx=X;float cl=-.36+.05*(ridge(u.x,21.,4.)-.5)-1.25*smoothstep(.10,.75,(sx-u.x)*sign(sx+.001)+.0);c=mix(c,vec3(.018,.021,.050)*(.6+.8*fb(u*8.)),smoothstep(.004,-.004,u.y-cl));
 {vec2 p=u-vec2(sx+.16*sign(sx+.001),-.365);float w=max(abs(p.x)-.125,max(-p.y-.05,p.y-.115));float rf=max(abs(p.x)*.62+(p.y-.215),.105-p.y);float ch=max(abs(p.x-.07)-.014,max(.1-p.y,p.y-.23));float d=min(min(w,rf),ch);c=mix(c,vec3(.012,.014,.036),smoothstep(.003,-.003,d));float wi=max(abs(p.x+.045*sign(sx))-.030,abs(p.y-.045)-.034);c=mix(c,vec3(1.,.80,.42),smoothstep(.003,-.003,wi));c+=vec3(1.,.66,.25)*.26*exp(-length(p-vec2(-.045*sign(sx),.045))*13.);float cr=min(abs(p.x+.045*sign(sx)),abs(p.y-.045));c=mix(c,vec3(.03,.025,.04),smoothstep(.0045,.002,cr)*smoothstep(.003,-.003,wi));}
 return c;}
vec3 sc(vec2 u){if(S==0)return S0(u);if(S==1)return S1(u);if(S==2)return S2(u);if(S==3)return S3(u);if(S==4)return S4(u);return S5(u);}
void main(){vec3 s=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=clamp(sc(((gl_FragCoord.xy+vec2(i,j)*.5-.25)*2.-R)/R.y),0.,1.2);s/=4.;s+=(h1(gl_FragCoord.xy)-.5)*.016;O=vec4(clamp(s,0.,1.),1);}
