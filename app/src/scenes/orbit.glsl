vec3 orbit(vec2 p){
    float r=length(p),rad=.108+.013*B;
    vec3 c=sky(p)+vec3(.17,.12,.56)*bell(4.2*r)*(.45+n(p*.48+.012*T));
    float z=sqrt(max(0.,rad*rad-r*r));
    vec3 normal=vec3(p,z)/rad;
    float lit=sat(dot(normal,vec3(-.56,.78,.23)));
    vec3 sphere=vec3(.08,.09,.35)*lit+vec3(1.,.34,.2)*lit*lit+vec3(.24,.82,1.)*pow(sat(r/rad),8.);
    c=mix(c,sphere,disc(r,rad))+vec3(.11,.53,1.)*(.39+K)*bell((r-rad)*57.);
    for(int j=0;j<5;j++){
        float k=float(j);
        vec2 u=rot(.6283*k+.25*T+.12*D)*p;
        float h=.31+.098*sin(.63*T+k)+.056*M;
        float radius=.32+.026*k+.024*B;
        vec2 q=vec2(u.x,u.y/h);
        float d=length(q)-radius;
        float phase=.88*T+D*.62+2.51*k+k*.16*T;
        vec2 body=radius*vec2(cos(phase),h*sin(phase));
        float b=length(u-body);
        float visibility=max(smoothstep(rad-.002,rad+.001,r),smoothstep(-.004,.004,u.y/h-z));
        vec3 color=hue(.15*k+.021*T);
        c+=color*visibility*((1.5+SN)*bell(d*365.)+(.17+.28*H+.25*SN)*bell(d*51.));
        c+=(color+.16)*visibility*(2.+1.56*HH+2.*spec(.22*k))*(bell(b*125.)+.32*bell(b*32.));
    }
    return c;
}
