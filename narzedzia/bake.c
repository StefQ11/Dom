// światło pośrednie w wierzchołkach: niebo, lampy, odbite słońce o 3 porach
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
#define A(a,b) ((V){(a).x+(b).x,(a).y+(b).y,(a).z+(b).z})
#define S(a,b) ((V){(a).x-(b).x,(a).y-(b).y,(a).z-(b).z})
#define M(a,k) ((V){(a).x*(k),(a).y*(k),(a).z*(k)})
#define DOT(a,b) ((a).x*(b).x+(a).y*(b).y+(a).z*(b).z)
static inline V X(V a,V b){return(V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline V nrm(V a){float l=1.f/sqrtf(DOT(a,a)+1e-20f);return M(a,l);}
typedef struct{float lo[3],hi[3];int l,n;}N; // n>0 liść
int nt;float*T;N*bv;int nb=1;int*id;V*v0,*e1,*e2,*ng;float(*al)[3];static float(*ce)[3];
static void bounds(N*n,int a,int b){for(int k=0;k<3;k++){n->lo[k]=1e9;n->hi[k]=-1e9;}for(int i=a;i<b;i++)for(int j=0;j<3;j++)for(int k=0;k<3;k++){float q=T[id[i]*12+j*3+k];if(q<n->lo[k])n->lo[k]=q;if(q>n->hi[k])n->hi[k]=q;}}
static float ar(float*l,float*h){float x=h[0]-l[0],y=h[1]-l[1],z=h[2]-l[2];return x*y+y*z+z*x;}
static void build(int ni,int a,int b){N*n=&bv[ni];bounds(n,a,b);int c=b-a;if(c<=3){n->l=a;n->n=c;return;}
 float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};for(int i=a;i<b;i++)for(int k=0;k<3;k++){float q=ce[id[i]][k];if(q<cl[k])cl[k]=q;if(q>ch[k])ch[k]=q;}
 float best=1e30;int bk=-1,bs=0;enum{B=16};for(int k=0;k<3;k++){float w=ch[k]-cl[k];if(w<1e-6)continue;int cn[B]={0};float lo[B][3],hi[B][3];for(int i=0;i<B;i++)for(int j=0;j<3;j++){lo[i][j]=1e9;hi[i][j]=-1e9;}
  for(int i=a;i<b;i++){int t=id[i],q=(int)((ce[t][k]-cl[k])/w*B);if(q>=B)q=B-1;cn[q]++;for(int j=0;j<3;j++)for(int m=0;m<3;m++){float f=T[t*12+j*3+m];if(f<lo[q][m])lo[q][m]=f;if(f>hi[q][m])hi[q][m]=f;}}
  float ra[B];int rc[B];float l[3]={1e9,1e9,1e9},h[3]={-1e9,-1e9,-1e9};int cc=0;for(int i=B-1;i>0;i--){for(int m=0;m<3;m++){if(lo[i][m]<l[m])l[m]=lo[i][m];if(hi[i][m]>h[m])h[m]=hi[i][m];}cc+=cn[i];rc[i]=cc;ra[i]=cc?ar(l,h):0;}
  float l2[3]={1e9,1e9,1e9},h2[3]={-1e9,-1e9,-1e9};cc=0;for(int i=0;i<B-1;i++){for(int m=0;m<3;m++){if(lo[i][m]<l2[m])l2[m]=lo[i][m];if(hi[i][m]>h2[m])h2[m]=hi[i][m];}cc+=cn[i];if(!cc||!rc[i+1])continue;float s=ar(l2,h2)*cc+ra[i+1]*rc[i+1];if(s<best){best=s;bk=k;bs=i;}}}
 int m;if(bk<0)m=(a+b)/2;else{float w=ch[bk]-cl[bk];int i=a,j=b-1;while(i<=j){int q=(int)((ce[id[i]][bk]-cl[bk])/w*B);if(q>=B)q=B-1;if(q<=bs)i++;else{int t=id[i];id[i]=id[j];id[j]=t;j--;}}m=i;if(m==a||m==b)m=(a+b)/2;}
 int l=nb;nb+=2;n->l=l;n->n=0;build(l,a,m);build(l+1,m,b);}
static inline int box(N*n,const float*o,const float*iv,float tm,float*tn){float a=0,b=tm;for(int k=0;k<3;k++){float x=(n->lo[k]-o[k])*iv[k],y=(n->hi[k]-o[k])*iv[k];float mi=x<y?x:y,ma=x<y?y:x;a=mi>a?mi:a;b=ma<b?ma:b;}*tn=a;return a<=b;}
static int ray(V o,V d,float tm,int any,float*th){float O[3]={o.x,o.y,o.z},iv[3]={1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)};int st[64],sp=0,hit=-1,c=0;float tn;if(!box(&bv[0],O,iv,tm,&tn))return-1;
 for(;;){N*n=&bv[c];if(n->n){for(int i=n->l;i<n->l+n->n;i++){int t=id[i];V p=X(d,e2[t]);float de=DOT(e1[t],p);if(fabsf(de)<1e-12f)continue;float in=1/de;V s=S(o,v0[t]);float u=DOT(s,p)*in;if(u<0||u>1)continue;V q=X(s,e1[t]);float w=DOT(d,q)*in;if(w<0||u+w>1)continue;float r=DOT(e2[t],q)*in;if(r>1e-4f&&r<tm){tm=r;hit=t;if(any)return t;}}if(!sp)break;c=st[--sp];}
  else{float a,b;int ha=box(&bv[n->l],O,iv,tm,&a),hb=box(&bv[n->l+1],O,iv,tm,&b);if(ha&&hb){int l=n->l,r=l+1;if(b<a){int t=l;l=r;r=t;}st[sp++]=r;c=l;}else if(ha)c=n->l;else if(hb)c=n->l+1;else{if(!sp)break;c=st[--sp];}}}
 *th=tm;return hit;}
static inline float rf(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)*(1.f/16777216.f);}
static V cosd(V n,float a,float b){float r=sqrtf(a),p=6.2831853f*b,x=r*cosf(p),y=r*sinf(p),z=sqrtf(1-a>0?1-a:0);V t=nrm(fabsf(n.y)<.9f?X((V){0,1,0},n):X((V){1,0,0},n)),q=X(n,t);return A(A(M(t,x),M(q,y)),M(n,z));}
int nl;float(*L)[5];float sn[3][4];
static void sky(V d,float*c){float y=d.y>0?powf(d.y,.48f):0;c[0]=.66f+(.13f-.66f)*y;c[1]=.78f+(.29f-.78f)*y;c[2]=.92f+(.62f-.92f)*y;if(d.y<0){c[0]=.17f;c[1]=.2f;c[2]=.12f;}}
static float lampE(int i,V p,V n,unsigned*s,int sh){V lp={L[i][0]+(rf(s)-.5f)*.08f,L[i][1],L[i][2]+(rf(s)-.5f)*.08f};V d=S(lp,p);float r2=DOT(d,d),r=sqrtf(r2);d=M(d,1/r);float c=DOT(d,n);if(c<=0)return 0;float k=L[i][3];if(L[i][4]>.5f){float a=d.y;k*=a<.55f?0:(a-.55f)/.45f;k*=k>0?1.35f:0;k+=L[i][3]*.03f;}float e=k*c/(r2+.02f)/3.14159f;if(e<1e-4f)return 0;float t;if(sh&&ray(p,d,r-.05f,1,&t)>=0)return 0;return e;}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int np,h[3];fread(h,4,3,f);nt=h[0];np=h[1];nl=h[2];fread(sn,4,12,f);T=malloc(nt*48);fread(T,48,nt,f);float*P=malloc(np*24);fread(P,24,np,f);L=malloc(nl*20+20);fread(L,20,nl,f);fclose(f);int spp=atoi(v[3]);
 id=malloc(nt*4);bv=malloc(sizeof(N)*(nt*2+2));v0=malloc(nt*12);e1=malloc(nt*12);e2=malloc(nt*12);ng=malloc(nt*12);al=malloc(nt*12);ce=malloc(nt*12);
 for(int i=0;i<nt;i++){float*q=T+i*12;id[i]=i;v0[i]=(V){q[0],q[1],q[2]};e1[i]=S(((V){q[3],q[4],q[5]}),v0[i]);e2[i]=S(((V){q[6],q[7],q[8]}),v0[i]);ng[i]=nrm(X(e1[i],e2[i]));for(int k=0;k<3;k++){al[i][k]=q[9+k];ce[i][k]=(q[k]+q[3+k]+q[6+k])/3;}}
 build(0,0,nt);fprintf(stderr,"tri %d pts %d lamps %d bvh %d\n",nt,np,nl,nb);float*R=calloc(np,36);
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<np;i++){V p={P[i*6],P[i*6+1],P[i*6+2]},n={P[i*6+3],P[i*6+4],P[i*6+5]};float*o=R+i*9;unsigned s=2463534242u;
  // odsunięcie od powierzchni i od narożników
  p=A(p,M(n,.012f));for(int k=0;k<2;k++){V t=nrm(fabsf(n.y)<.9f?X((V){0,1,0},n):X((V){1,0,0},n)),b=X(n,t);for(int j=0;j<4;j++){V d=j==0?t:j==1?M(t,-1):j==2?b:M(b,-1);float r;if(ray(p,d,.05f,0,&r)>=0)p=A(p,M(d,r-.05f));}}
  {unsigned z=88172645u;int h=0;for(int j=0;j<24;j++){V w=cosd(n,rf(&z),rf(&z));float r;if(ray(p,w,.06f,1,&r)>=0)h++;}if(h>13){o[0]=-1;continue;}}
  double e[9]={0};for(int l=0;l<nl;l++){float q=0;for(int j=0;j<4;j++)q+=lampE(l,p,n,&s,1);q/=4;e[3]+=q;e[4]+=q*.80f;e[5]+=q*.60f;}
  for(int j=0;j<spp;j++){float th[3]={1,1,1};V q=p,m=n;double g=.7548776662*j,k=.5698402910*j;float a=(float)(g-floor(g)),b=(float)(k-floor(k));for(int d=0;d<5;d++){V w=cosd(m,d?rf(&s):a,d?rf(&s):b);float t;int hi=ray(q,w,1e6f,0,&t);if(hi<0){float cc[3];sky(w,cc);for(int z=0;z<3;z++)e[z]+=th[z]*cc[z]/spp;break;}
    V x=A(q,M(w,t)),nn=ng[hi];if(DOT(nn,w)>0)nn=M(nn,-1);x=A(x,M(nn,.002f));for(int z=0;z<3;z++)th[z]*=al[hi][z];
    if(nl){float W[256],sw=0;for(int l=0;l<nl;l++){V D=S(((V){L[l][0],L[l][1],L[l][2]}),x);float r2=DOT(D,D),c=DOT(D,nn);float k=c>0?L[l][3]*c/sqrtf(r2)/(r2+.05f):0;if(L[l][4]>.5f){float y=D.y/sqrtf(r2);k*=y<.55f?.03f:1;}sw+=k;W[l]=sw;}
     if(sw>1e-7f){float u=rf(&s)*sw;int l=0;while(l<nl-1&&W[l]<u)l++;float pr=(W[l]-(l?W[l-1]:0))/sw;float q2=pr>0?lampE(l,x,nn,&s,1)/pr:0;if(q2>4)q2=4;e[3]+=th[0]*q2/spp;e[4]+=th[1]*q2*.80f/spp;e[5]+=th[2]*q2*.60f/spp;}}
    for(int z=0;z<3;z++){V sd={sn[z][0],sn[z][1],sn[z][2]};float co=DOT(sd,nn);float t2;if(co>0&&ray(x,sd,1e6f,1,&t2)<0)e[6+z]+=(th[0]*.35f+th[1]*.5f+th[2]*.15f)*3.5f/3.14159f*co/spp;}
    float mx=fmaxf(th[0],fmaxf(th[1],th[2]));if(d>1){if(rf(&s)>mx)break;for(int z=0;z<3;z++)th[z]/=mx;}q=x;m=nn;}}
  for(int k=0;k<9;k++)o[k]=(float)e[k];}
 f=fopen(v[2],"wb");fwrite(R,36,np,f);fclose(f);}
