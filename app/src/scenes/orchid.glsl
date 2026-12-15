vec3 orchid(vec2 p){
    vec2 q=rot(.066*T)*p;
    float a=atan(q.y,q.x),r=length(q);
    vec3 c=vec3(.082,.004,.072)+sky(p)*.44;
    float pulse=spec(abs(a)/PI);
    for(int i=0;i<4;i++){
        float j=float(i);
        float wave=a+.42*j+.18*sin(.32*T+j)+r*(.46+.32*M);
        float sides=5.+j;
        float petals=.5+.5*cos(sides*wave);
        float edge=(.235+.151*sqrt(max(.0,petals))+.024*B+.01*pulse)*(1.-.187*j);
        float d=r-edge;
        float x=sat(r/edge);
        vec3 flower=mix(vec3(.38,.024,.84),vec3(1.,.043,.29),.5+.5*sin(j*.92+D*.27));
        float vein=abs(sin(49.*wave+2.3*sin(3.*wave+14.*r+T)));
        float intensity=(.16+.55*petals)*(.6+1.2*x*x);
        vec3 col=flower*(intensity+.42*bell(vein*8.)*x);
        col+=vec3(1.,.45,.21)*bell(d*57.)*(.57+HH*.44+SN*.33);
        c=mix(c,.24*c+col,.92*(1.-smoothstep(-.002,.002,d)));
        c+=vec3(.98,.24,.65)*bell(d*312.)*(.79+.61*H);
    }
    c+=vec3(1.,.66,.052)*bell((r-.058)*42.)*(1.1+cos(29.*a+11.*r+T))*(.9+SN);
    c+=vec3(1.,.516,.04)*bell(r*19.)*(2.4+K);
    return c+star(p*.95-.018*D)*vec3(1.,.84,.45)*(1.+HH)*bell(4.*r);
}
