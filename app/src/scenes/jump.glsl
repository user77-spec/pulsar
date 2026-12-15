vec3 jump(vec2 p){
    p-=vec2(.155*sin(.35*T),.086*cos(.49*T));
    float r=length(p)+.0001;
    float z=log(r);
    float a=atan(p.y,p.x)/TAU+.014*T;
    float v=a-(.026+.009*M)*sin(z*2.+.44*T);
    float bar=spec(abs(2.*fract(a)-1.));
    float front=bell((r-.125-.76*FRONT)*10.);
    z-=.058*B+.085*K;
    vec3 c=vec3(.045,.009,.15)*(.7+.7*B);
    float g=0.;
    for(int i=0;i<4;i++){
        float j=float(i);
        vec2 uv=vec2(v*(1.+j*2.)+.13*j+.00092*(j-1.5)*HH,z*.067-D*(.092+.023*j)-.08*j);
        vec3 h=textureLod(noiseTex,uv,0.).rgb;
        vec3 ray=mix(vec3(.045,.22,1.),vec3(.92,.021,.46),smoothstep(.26,.69,h.x));
        ray=mix(ray,vec3(.1,.93,1.),smoothstep(.57,.84,h.y));
        float line=pow(h.z,9.)+pow(h.y,13.)*.7;
        float pulse=smoothstep(.48,.96,h.x)*h.y;
        c+=ray*(line*(2.5+K*2.)+.46*pulse);
        c+=vec3(.7,.82,1.)*line*(SN*(.42+2.5*front)+HH*(.29+.22*j)+bar*H);
        g+=line*pulse;
    }
    c+=vec3(.37,.23,1.)*.031/(.003+r*r)*(.3+B);
    c+=vec3(.5,.82,1.)*(g*3.+bell(r*33.)*6.);
    c+=vec3(.25,.32,.9)*bell(p.y*115.)*bell(p.x*3.);
    c+=vec3(.27,.54,1.)*SN*front*(.1+.55*bar);
    c*=.86+.66*bar;
    return c;
}
