vec3 sunset(vec2 p){
    float horizon=-.113;
    vec2 q=p-vec2(0.,horizon);
    vec3 pink=vec3(1.,.038,.48),blue=vec3(.13,.04,.9);
    vec2 sun=q-vec2(0.,.152);
    float r=length(sun);
    float radius=.205+.022*B+.014*K;
    vec3 c=vec3(.024,.004,.1)+blue*.27+pink*bell(q.y*4.6)+sky(p)*.64;
    c+=vec3(1.,.15,.13)*.41*bell(r*3.7);
    float mask=1.-smoothstep(radius-.001,radius+.001,r);
    float stripe=mix(smoothstep(.0,.056,fract(q.y*40.-.11*T-.13*HH)-sat(.67-2.9*q.y)),1.,smoothstep(.195,.245,q.y));
    vec3 disk=mix(vec3(1.,.034,.144),vec3(1.,.72,.072),smoothstep(.06,.35,q.y));
    c=mix(c,disk*3.6,mask*stripe);
    float ridge=spec(abs(p.x)*1.16);
    c+=vec3(1.,.45,.12)*SN*bell((r-radius-.055*FRONT)*42.);
    for(int i=0;i<3;i++){
        float j=float(i);
        float x=q.x+.0025*T*(1.+j);
        float z=hill(x,3.-j)-.017*j+(.012-.004*j)*ridge+.008*M;
        vec3 col=mix(vec3(.28,.025,.34),vec3(.023,.004,.08),.5*j);
        c=mix(c,col,1.-smoothstep(z-.002,z,q.y));
        c+=pink*(.69+SN+.62*M)*bell((z-q.y)*528.);
        c+=vec3(.65,.81,1.)*(.43*H+1.6*HH)*bell((z-q.y+.003*AIR)*344.);
    }
    if(q.y<0.){
        float z=-.13/q.y;
        vec2 grid=vec2(q.x*z*5.5,z-.86*D-.19*K);
        vec2 g=abs(fract(grid-.5)-.5);
        vec2 wid=vec2(.0042*z,.0016*z*z);
        vec2 lines=wid/(g+wid);
        float light=(lines.x+lines.y);
        c=vec3(.052,.012,.12)+pink*(.65+.65*K)*bell(8.*p.x)*bell(q.y*6.);
        c+=mix(pink,vec3(.05,.4,1.),sat(abs(q.x)*2.4))*light*(1.77+.5*B);
        c+=vec3(.31,.88,1.)*(.8*H+1.54*HH)*lines.x*lines.y*3.;
        c+=pink*SN*(.11+1.38*bell((q.y+.37*FRONT)*21.))*(.35+light);
        c=mix(pink*1.2,c,smoothstep(.0,.063,-q.y));
    }
    return c;
}
