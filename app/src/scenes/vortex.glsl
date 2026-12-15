vec3 vortex(vec2 p){
    vec2 q=rot(.09*sin(.16*T)+.36)*p;
    q.y*=1.37+.13*sin(.2*T);
    float r=length(q)+.001;
    float l=log(r);float a=atan(q.y,q.x);
    vec2 fog=(texture(noiseTex,q*.24+.016*T).xy-.5);
    float swirl=a+2.27*l-.25*D-.053*B-.026*K+.23*sin(3.*l+.26*T)+.65*fog.x+.15*fog.y;
    vec2 v=vec2(cos(swirl),sin(swirl));
    vec2 u=v*(.32+.11*r)+vec2(l*.21-.046*D,.025*T);
    vec3 e=texture(noiseTex,u*.65).rgb-.5;
    vec3 f=texture(noiseTex,u*.94+.085*e.xy).rgb-.5;
    float arm=v.y+.62*e.x+.31*f.x+.052*spec(sat(r*1.19))+.057*M*sin(6.*l+.4*T);
    float d=abs(arm);
    vec3 hot=vec3(1.,.086,.38),cold=vec3(.01,.87,1.);
    vec3 col=mix(hot,cold,smoothstep(-.64,.72,v.x+.25*sin(l*3.+.12*T)));
    col=mix(col,vec3(.31,.065,1.),sat(d*.75+e.x));
    float cloud=exp2(-d*3.35)*max(0.,.81+e.y+f.x*1.85+f.z*.8);
    float fil=0.;
    vec2 wind=u;
    float w=1.;
    for(int i=0;i<4;i++){
        wind=wind*1.43+vec2(.41,.36)+e.xy*.062;
        vec3 tex=texture(noiseTex,wind).rgb-.5;
        float m=arm+.019*(HH+.48*AIR)*(float(i)-1.5)+.85*tex.x+.18*tex.y+.16*sin(l*7.+T+w*3.);
        fil+=w*(bell(m*85.)+.15*bell(m*17.));
        w*=.78;
    }
    float rays=star(u*1.52+.055*e.xy+.003*HH)*(.35+2.5*cloud)*(1.+2.6*HH+AIR);
    vec3 c=col*(.12+(1.3+B*.9)*cloud+fil*1.3)+mix(col,vec3(1),.74)*rays;
    c+=vec3(.08,.07,.34)*bell(arm*2.);
    c*=(1.-smoothstep(.0,1.67,r));
    float cp=length(p);
    c+=vec3(.45,.65,1.)*.004/(cp*cp+.003);
    c+=vec3(1.,.75,.54)*(3.+2.*K)*bell(cp*46.);
    c+=vec3(.44,.68,1.)*bell(p.y*430.)*bell(p.x*5.);
    c+=col*col*.24*bell(d*2.);
    c+=vec3(.52,.85,1.)*(.2+H)*fil*fil;
    float crest=bell((r-.14-.81*FRONT)*12.);
    c+=SN*(vec3(.78,.52,1.)*(.17+1.25*crest)*(fil+cloud)+col*crest*.75);
    c+=vec3(.55,.84,1.)*bell(p.y*240.)*bell(p.x*3.)*SN*2.1;
    c+=vec3(.22,.63,1.)*(.38*HH+.26*AIR)*fil;
    c+=sky(rot(.018*T)*p)*(.55+cloud);
    return c;
}

// Light trails in cylindrical coordinates. The angular texture wraps once.
