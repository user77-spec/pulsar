vec3 aurora(vec2 p){
    float y=p.y+.111;
    float w=max(0.,-y);
    vec3 ripple=texture(noiseTex,vec2(p.x*.43,w*13.-T*.22)).rgb-.5;
    vec2 q=vec2(p.x,abs(y));
    if(y<0.)q+=ripple.xy*min(.15,w*.57);
    float ridge=spec(sat(abs(q.x)*1.18));
    float front=bell((abs(q.x)-.87*FRONT)*7.);
    vec3 c=vec3(.004,.014,.074)+sky(q*.91)+vec3(.044,.21,.36)*bell(6.*q.y);
    for(int i=0;i<3;i++){
        float j=float(i);
        float x=q.x+.086*sin(q.y*4.+j+.41*T)+.03*T+.43*j;
        float y0=.209+.035*j+.072*sin(5.*x+.26*T)+.055*sin(2.*x-1.74*j)-.034*B-.014*K+.012*ridge+.016*M*sin(11.*x+j);
        float f=q.y-y0;
        vec3 mist=texture(noiseTex,vec2(x*.27+.036*j,.14*j+.015*T+q.y*.078)).rgb;
        float light=mist.y*(.24+mist.x*1.4)*(.44+mist.z)*1.35;
        vec3 col=mix(vec3(.013,1.,.54),vec3(.36,.05,.84),smoothstep(.0,.21,f+.031*j));
        float shape=bell(max(0.,f)*7.9)*smoothstep(-.025,.014,f);
        c+=col*shape*light*(.86+.52*M+.15*H);
        c+=vec3(.05,.57,.74)*bell(f*54.)*light;
        c+=vec3(.42,1.,.83)*SN*light*(.08+.91*front)*shape;
        float crease=bell((f-.0032*HH*(1.+j))*185.);
        c+=vec3(.31,.84,1.)*(.44*H+1.14*HH)*crease*light;
        c+=vec3(.23,.16,.64)*AIR*mist.z*mist.z*shape;
    }
    float z=hill(q.x,1.)*.52+.027;
    c=mix(vec3(.004,.008,.036),c,smoothstep(z-.002,z+.001,q.y));
    if(y<0.)c=c*vec3(.49,.61,.72)+vec3(.034,.077,.18)*(.6+ripple.g);
    if(y<0.)c+=vec3(.12,.61,.86)*HH*max(0.,ripple.z-.19)*bell((w-.18)*7.);
    return c;
}
