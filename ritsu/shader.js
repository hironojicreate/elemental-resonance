/* 座と混沌の札の絵。盤の上では生きて動き（LIVE）、手札などの絵は同じものを一枚ずつ書き出して使う（tools/ritsu/art/render.js） */
const CARD_FS = `// 座と混沌の札。K:0火 1水 2風 3土 5混沌 6光 7闇 8無垢　L:力(0〜9)　T:時　E:混沌の元素　A:荒ぶり(0〜1)　V:無垢の覆い　F:ひらめき
out vec4 O;
#ifdef LIVE
in vec2 vu;uniform float Px;
#else
uniform vec2 R;
#endif
uniform float K,L,T,E,A,V,F;
#define PI 3.14159265
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s;}
float web(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=h2(i+g);o=.5+.42*sin(t+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
float lv(float l){return -1.4+2.8*clamp(l/9.,0.,1.12);}
vec3 rays(vec2 u,vec3 c,float k){float r=length(u),a=atan(u.y,u.x);float g=0.;for(int i=1;i<6;i++)g+=smoothstep(.012,.0,abs(r-.27*float(i))-.002);float y=pow(.5+.5*cos(a*12.+T*.15),70.)*smoothstep(.1,.22,r);c=mix(c,vec3(1.,.985,.93),k*.55*clamp(g+y*.9,0.,1.));return mix(c,vec3(1.,.99,.95),k*clamp(exp(-r*r*16.)*1.15,0.,1.));}
vec3 fire(vec2 u){float h=lv(L)-.42*(1.-smoothstep(0.,1.,L));vec2 p=vec2(u.x*1.5,u.y*.9-T*.95);
 float w=fb(p*1.5)*1.0+.5*fb(p*3.1+vec2(3.,-T*.6));float sway=.16*sin(u.y*2.2-T*1.6+1.5*w);
 float q1=abs(fract((u.x+sway)*1.05+.13*sin(T*.7))-.5)*2.,q2=abs(fract((u.x-sway*1.4)*2.3+.37+.1*sin(T*1.1))-.5)*2.;float top=h+(.42-L*.015)*(w-.74)+.34*pow(q1,1.7)-.13+.17*pow(q2,1.9)-.07;top=mix(top,3.,smoothstep(8.4,9.,L));
 float d=(top-u.y);float m=smoothstep(0.,.14,d);float dep=clamp(d/(1.+.13*L),0.,1.);
 vec3 bg=mix(vec3(.20,.02,.012),vec3(.40,.055,.02),smoothstep(1.5,-1.,u.y-h*.6))+vec3(.55,.13,.02)*exp(-max(0.,-d)*3.2)*.8;
 float s=fb(vec2(u.x*2.6+sway,u.y*1.1-T*1.1)*1.6+4.);float vein=pow(1.-abs(2.*s-1.),3.5);
 vec3 c=mix(vec3(.93,.19,.02),vec3(1.,.50,.06),smoothstep(.0,.55,dep));c=mix(c,vec3(1.,.90,.46),smoothstep(.25,1.,dep)*.72+vein*.42);
 vec3 k=mix(bg,c,m);k+=vec3(1.,.72,.2)*smoothstep(.075,.0,abs(d-.03))*.5;
 vec2 q=vec2(u.x*3.,u.y*2.2-T*.8);vec2 i=floor(q);float e=h1(i+3.);vec2 f=fract(q)-.5-.3*(h2(i)-.5);k+=vec3(1.,.66,.25)*smoothstep(.07,.0,length(f))*step(.78,e)*smoothstep(-.1,.3,u.y-h+.4)*.9*step(.5,L);
 return k;}
vec3 water(vec2 u){float h=lv(L);float s=h+.030*sin(u.x*5.+T*1.5)+.020*sin(u.x*9.-T*2.1);s=mix(s,3.,smoothstep(8.4,9.,L));float d=s-u.y;
 vec3 bg=mix(vec3(.008,.03,.16),vec3(.02,.07,.30),smoothstep(1.6,-1.2,u.y));bg+=vec3(.10,.25,.6)*exp(-max(0.,-d)*3.)*.5;
 vec2 p=u*vec2(1.7,2.1)+vec2(.0,T*.06);p+=.22*vec2(sin(p.y*1.9+T*.4),cos(p.x*1.7+T*.33));p+=.30*vec2(fb(p*1.1+3.),fb(p*1.1+11.));float a=web(p*1.45,T*.5);float l=pow(1.-smoothstep(0.,.36,a),3.2)+.38*pow(1.-smoothstep(0.,.30,web(p*3.1+4.,T*.6)),3.);
 vec3 c=mix(vec3(.05,.33,.95),vec3(.012,.085,.48),smoothstep(0.,1.9,d));c+=vec3(.42,.80,1.)*l*mix(.95,.45,smoothstep(0.,1.8,d));
 vec3 k=mix(bg,c,smoothstep(0.,.012,d));k=mix(k,vec3(.90,.985,1.),smoothstep(.030,.0,abs(d-.014))*.96);
 return k;}
vec3 wind(vec2 u){vec3 k=mix(vec3(.52,.79,.745),vec3(.88,.97,.95),smoothstep(-1.5,1.4,u.y+.3*fb(u*1.2+vec2(T*.12,0.))));float full=smoothstep(8.4,9.,L);
 float ln=pow(.5+.5*sin((u.y*6.+2.*fb(u*vec2(.8,1.4)+vec2(-T*.25,0.)))*3.1),18.);k=mix(k,vec3(1.),ln*.5);
 float P=2.8/9.3,y0=-1.36;float cx=.09*sin(u.y*2.1+T*.8);float h=y0+P*L;
 for(int pass=0;pass<2;pass++){bool front=pass==1;for(int i=0;i<9;i++){float fi=float(i);if(fi>=L)break;float ym=y0+P*(fi+.5);float rx=(.20+.072*fi)*(1.+.05*sin(T+fi));float x=(u.x-cx)/rx;if(abs(x)>1.)continue;
   float th=asin(clamp(x,-1.,1.))/PI;// -.5..+.5
   float ys=front?y0+P*(fi+.25+.5*(th+.5)*.9):y0+P*(fi+.72+.5*(.5-th)*.9);ys+=front?-.10*sqrt(1.-x*x)*(.6+.05*fi):.10*sqrt(1.-x*x)*(.6+.05*fi);
   float on=clamp((h-ys)/P+.55,0.,1.);float w=(.030+.050*sqrt(1.-x*x))*(1.+.05*fi)*on;float d=abs(u.y-ys);
   float sh=smoothstep(w+.07,w-.02,abs(u.y-ys+.055));if(front)k*=1.-.16*sh*on;
   float m=smoothstep(w+.008,w-.008,d)*step(.002,w);float g=.5+.5*sin(x*3.1+fi*1.7-T*2.4);vec3 c=front?mix(vec3(.0,.30,.28),vec3(.05,.56,.50),g):mix(vec3(.38,.70,.645),vec3(.52,.80,.75),g);c=mix(c,vec3(1.),front?pow(g,5.)*.85:pow(g,6.)*.4);c*=front?.86+.28*smoothstep(-w,w,u.y-ys):1.;k=mix(k,c,m);}}
 return k;}
vec3 earth(vec2 u){float h=lv(L);float jit=.055*(fb(vec2(u.x*1.6,3.))-.5)*2.+.018*(ns(vec2(u.x*9.,1.))-.5);float full=smoothstep(8.4,9.,L);float s=mix(h+jit,3.,full);float d=s-u.y;
 vec3 bg=mix(vec3(.085,.05,.03),vec3(.17,.10,.06),smoothstep(1.6,-1.3,u.y));bg*=.8+.4*fb(u*3.);
 float yy=(u.y+1.4)/2.8*9.-.35*(fb(vec2(u.x*1.3+floor((u.y+1.4)/2.8*9.)*3.7,1.))-.5)*1.2;float b=floor(yy),f=fract(yy);float t=h1(vec2(b,3.7));
 vec3 c=mix(vec3(.24,.125,.062),vec3(.47,.27,.14),t);c=mix(c,vec3(.93,.75,.46),step(.5,fract(b*.5+.25)));c*=.72+.5*fb(vec2(u.x*6.,yy*5.));c*=.60+.40*smoothstep(0.,.10,f)*smoothstep(1.,.90,f);
 float g=ns(u*34.);c*=.9+.2*g;float cr=abs(fb(u*1.5+20.)-.5);c=mix(c,vec3(1.,.86,.5),(1.-smoothstep(.002,.012,cr))*.75*smoothstep(4.,9.,L));
 vec3 k=mix(bg,c,smoothstep(0.,.012,d));k=mix(k,vec3(1.,.87,.58),smoothstep(.030,.0,abs(d-.014))*.85*(1.-full));return k;}
vec3 ec(float e){return e<.5?vec3(1.,.42,.06):e<1.5?vec3(.16,.47,1.):e<2.5?vec3(.80,1.,.95):vec3(.93,.72,.42);}
vec3 chaos(vec2 u){float q=clamp(L/9.,0.,1.);float t=T*(.25+.5*A);vec2 p=u;float r=length(p),a=atan(p.y,p.x);
 float tw=2.6*exp(-r*1.1);float ca=cos(tw+t*.6),sa=sin(tw+t*.6);p=mat2(ca,-sa,sa,ca)*p;
 vec2 w=vec2(fb(p*1.7+t*.5),fb(p*1.7+9.-t*.4));float n=fb(p*2.1+w*2.3);float fil=pow(1.-abs(2.*n-1.),5.);
 vec3 col=ec(E);vec3 k=vec3(.022,.020,.028)+.035*n;
 float ring=exp(-abs(r-(.50+.16*q)-.16*(n-.5))*6.5);float body=smoothstep(1.5,.35,r);
 k+=col*fil*(.28+.9*ring)*body*(.55+.6*A);k+=col*ring*.20;
 if(E>2.5)k+=col*step(.80,h1(floor(u*26.)))*ring*.25; // 土は粒、水は網、風は筋、火は炎
 if(E>.5&&E<1.5)k+=vec3(.35,.7,1.)*pow(1.-smoothstep(0.,.3,web(p*2.3,t*2.)),4.)*ring*.9;
 if(E>1.5&&E<2.5)k+=col*pow(.5+.5*sin(a*3.+r*13.-t*6.),14.)*ring*.55;
 float core=.26+.20*q;float ce=core+.05*sin(a*3.+t*2.)+.04*sin(a*5.-t*3.);k=mix(vec3(.004),k,smoothstep(ce-.03,ce+.07,r));float rim=pow(max(0.,.5+.5*sin(a*2.-t*3.+1.)),1.6);k+=mix(col,vec3(1.),.65)*(smoothstep(.026,.0,abs(r-ce-.012))*(.10+.95*rim)+exp(-abs(r-ce)*16.)*.30*rim);
 return k;}
vec3 light(vec2 u){vec3 g=vec3(1.,.86,.50);float r=length(u),a=atan(u.y,u.x);float ray=pow(.5+.5*cos(a*16.+T*.2),8.)*.5+pow(.5+.5*cos(a*8.-T*.1),24.);vec3 c=g*(1.08-.16*r)+vec3(1.,.96,.8)*ray*.32*smoothstep(1.7,.3,r);c+=vec3(1.,.98,.9)*.8*exp(-max(0.,r-.34)*4.5);c=mix(c,vec3(1.,.995,.96),smoothstep(.355,.335,r));return mix(c,vec3(.74,.47,.06),.85*smoothstep(.012,0.,abs(r-.47))+.5*smoothstep(.009,0.,abs(r-.76)));}
vec3 dark(vec2 u){float r=length(u),a=atan(u.y,u.x);vec3 c=vec3(.060,.045,.105)*(1.3-.4*r);float w=exp(-max(0.,r-.52)*6.)*(.55+.45*cos(a-1.1))*(.7+.6*fb(vec2(a*3.,r*5.-T*.3)));c+=vec3(.70,.58,1.)*w*1.15;c=mix(c,vec3(.005,.004,.012),smoothstep(.53,.51,r));c+=vec3(1.,.95,1.)*smoothstep(.02,0.,abs(r-.525))*(.35+.65*smoothstep(-.3,1.,cos(a-1.1)));return c+vec3(1.)*exp(-length(u-.525*vec2(cos(1.1),sin(1.1)))*22.)*1.2;}
vec3 pure(vec2 u){float r=length(u);vec3 c=mix(vec3(.80,.815,.84),vec3(.95,.955,.965),smoothstep(-1.4,1.4,u.y));c*=1.-.20*smoothstep(.24,-.12,length(u-vec2(.05,-.10))-.5);float q=.5;if(r<q){vec3 n=vec3(u/q,sqrt(max(0.,1.-r*r/q/q)));vec3 k=mix(vec3(.84,.86,.90),vec3(1.),.5+.5*n.y);k*=.88+.14*n.z;k+=pow(max(0.,dot(n,normalize(vec3(-.45,.62,.64)))),50.)*.5;c=mix(c,k,smoothstep(q,q-.012,r));}c=mix(c,vec3(.55,.57,.62),.5*smoothstep(.009,0.,abs(r-.74)));return c;}
vec3 card(vec2 u){vec3 c;
 if(K<.5)c=fire(u);else if(K<1.5)c=water(u);else if(K<2.5)c=wind(u);else if(K<3.5)c=earth(u);else if(K<5.5)c=chaos(u);else if(K<6.5)c=light(u);else if(K<7.5)c=dark(u);else c=pure(u);
 if(K<3.5){float k=smoothstep(8.5,9.,L);if(k>0.)c=rays(u,c,k);}
 if(V>0.){float e=max(abs(u.x),abs(u.y)/1.4);float n=fb(u*2.+T*.15);c=mix(c,vec3(.97,.975,.99),V*(.30+.62*smoothstep(.62,1.02,e+.25*(n-.5))));}
 c=mix(c,K<5.5&&K>3.5?vec3(1.):c*1.3+.25,F);return c;}
#ifdef LIVE
void main(){vec2 q=abs(vu)-vec2(1.,1.4)+.085;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.085;float al=smoothstep(Px,-Px,d);vec3 s=card(vu);s+=(h1(gl_FragCoord.xy+fract(T))-.5)*.014;O=vec4(clamp(s,0.,1.)*al,al);}
#else
void main(){vec3 s=vec3(0);for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=clamp(card(((gl_FragCoord.xy+vec2(i,j)*.5-.25)*2.-R)/R.x),0.,1.3);s/=4.;s+=(h1(gl_FragCoord.xy)-.5)*.014;O=vec4(clamp(s,0.,1.),1);}
#endif
`;
