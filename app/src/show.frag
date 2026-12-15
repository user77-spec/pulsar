#version 300 es
precision highp float;
precision highp int;
out vec4 frag;
uniform sampler2D noiseTex,starTex,previous;
uniform vec2 res;
uniform vec4 audio,opt,accents;
uniform float tm,drive,bands[64];
uniform int scene;
#define B audio.x
#define M audio.y
#define H audio.z
#define K audio.w
// Low/body/treble/kick plus percussive attacks, air and front propagation.
#define SN accents.x
#define HH accents.y
#define AIR accents.z
#define FRONT accents.w
#define T tm
#define D drive
#define PI 3.14159265
#define TAU 6.2831853
float sat(float v){return clamp(v,0.,1.);}
float sq(float x){return x*x;}
float bell(float x){return 1./(1.+x*x);}
mat2 rot(float a){vec2 c=cos(vec2(a,a-1.5707963));return mat2(c.x,c.y,-c.y,c.x);}
float n(vec2 uv){return texture(noiseTex,uv).x;}
float star(vec2 uv){return texture(starTex,uv).r;}
float spec(float q){
    float u=clamp(q,0.,1.)*62.999;
    int i=int(u);return mix(bands[i],bands[i+1],fract(u));
}
vec3 sky(vec2 p){
    vec2 u=p+vec2(.0006*T,.002*T);
    float base=star(u*.68);
    vec2 jitter=vec2(.0032*HH,-.0023*AIR);
    float dust=star(u*1.65+.012*T+jitter);
    float sparkle=HH*(.28+base*1.7)+AIR*.34;
    return (base+(.35+.75*H)*dust)*vec3(.72,.83,1.)*(.8+.72*H)
         + vec3(.45,.9,1.)*sparkle*(base+2.3*dust);
}
vec2 fold(vec2 p,float sectors,float spin){
    float a=TAU/sectors;
    float t=abs(mod(atan(p.y,p.x)+spin+.5*a,a)-.5*a);
    return vec2(cos(t),sin(t))*length(p);
}
float hill(float x, float j){
    vec3 m=texture(noiseTex,vec2(x*.21+.07*j,j*.28)).rgb;
    return (.095*m.z+.27*m.y+.26*m.x)*(.17+smoothstep(.08,.77,abs(x)))*(.57+.16*j);
}

uniform vec4 variation;
float hash12(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float rim(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
float disc(float d,float r){return 1.-smoothstep(r-.0015,r+.0015,d);}
vec3 hue(float v){return .54+.46*cos(6.2831853*v+vec3(.0,2.1,4.2));}
// @SCENES
void main(){
    vec2 p=(gl_FragCoord.xy-.5*res)/res.y;
    p.y-=opt.z;
    // Bass acts at scene scale. Treble only perturbs the finer layers above.
    p*=1.-.017*B-.039*K;
    if(variation.w>.5){
        p=rot(variation.y)*p*variation.x;
        if(variation.z>1.)p=fold(p,variation.z,.033*T);
    }
    vec3 c;
    // @ROUTES
    float shade=1.-.41*smoothstep(.36,1.12,length(p));
    c=1.-exp(-max(c,vec3(0))*opt.y*shade);
    if(abs(opt.x)>.001){
        vec3 axis=vec3(.57735027);
        c=c*cos(opt.x)+cross(axis,c)*sin(opt.x)+axis*dot(axis,c)*(1.-cos(opt.x));
    }
    if(opt.w>.0){
        vec2 uv=gl_FragCoord.xy/res;
        vec2 st=(uv-.5)*(.954+.046*opt.w)+.5;
        c=mix(c,texture(previous,st).rgb,opt.w);
    }
    frag=vec4(c,1.);
}
