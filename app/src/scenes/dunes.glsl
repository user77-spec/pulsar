vec3 dunes(vec2 p){
    vec2 sun=p-vec2(.13+.08*sin(.18*T),.084+.018*B);
    float r=length(sun);
    vec3 sand=vec3(1.,.39,.074),coral=vec3(1.,.089,.08);
    float radius=.181+.009*K;
    float wind=n(p*vec2(.16,1.28)+vec2(.011*T,.0));
    vec3 c=mix(vec3(.18,.04,.42),coral*1.26,sat(.81-p.y*1.57));
    c+=sand*(.12+.45*wind)*bell(5.*p.y)+sky(p)*.34;
    c+=sand*(.51+.23*M)*bell(4.5*r);
    c=mix(c,vec3(2.8,1.23,.36)*(.74+.46*wind+.32*K),disc(r,radius));
    c+=sand*bell((r-radius)*174.)*(.6+SN);
    for(int i=0;i<6;i++){
        float k=float(i),a=p.x*(4.1+.43*k)+k*1.93+(.12+.057*k)*T;
        float h=.042-.069*k+.067*sin(a)+.043*cos(.57*a+.48*k)+.021*M*sin(1.9*a+T);
        float y=p.y-h;
        float g=.5+.49*cos(a);
        vec3 col=mix(vec3(.22,.012,.126),vec3(1.,.312,.041),g)*(.88-.112*k);
        col+=coral*(.63-.09*k)*bell(12.*y);
        col+=sand*bell(43.*y)*(.35+.72*g+.35*SN*bell((k-5.*FRONT)*1.54));
        col+=sand*.037*sin(492.*y+wind*2.)*g;
        c=mix(col,c,smoothstep(-.002,.002,y));
        c+=sand*(.25+HH*.56 +1.7*SN*bell((k-5.*FRONT)*1.54))*bell(y*421.);
    }
    return c+sand*star(p+vec2(.067*D,.005*T))*.29*(.54+H);
}
