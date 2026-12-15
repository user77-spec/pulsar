vec3 radar(vec2 p){
    vec2 q=rot(-.85*T-.51*D)*p;
    float r=length(p),a=atan(q.y,q.x)/TAU+.5;
    float v=spec(abs(a-.5)*2.);
    float sweep=fract(.5-a);
    float tick=abs(fract(a*120.)-.5);
    float inner=disc(r,.38),m=.2*n(.9*p+.01*T);
    vec2 grid=abs(fract(p*10.+.5)-.5);
    vec3 mint=vec3(.04,1.,.57);
    vec3 c=mint*(.009+.075*bell(min(grid.x,grid.y)*94.)+m*m)+sky(p)*.24;
    c+=mint*inner*(exp(-sweep*11.)*(.41+M)+1.5*bell(640.*sweep)+.32*bell(62.*(fract(r*11.+.5)-.5)));
    c+=mint*(1.26*bell((r-.381)*550.)+.46*bell((r-.372)*480.)+.08*bell((r-.394)*28.));
    c+=vec3(.28,.85,1.)*bell(12.*tick)*step(.392,r)*disc(r,.405+.057*v+.016*HH)*(1.+H);
    c+=mint*(bell(390.*(r-.36*FRONT))*1.4+.41*bell(49.*(r-.36*FRONT)))*SN;
    vec2 b=rot(.09*T)*p*7.;
    vec2 id=floor(b);
    float h=hash12(id),y=hash12(id+5.);
    vec2 u=fract(b)-.2-.6*vec2(h,y);
    float d=length(u);
    float bright=spec(y)*1.5+exp(-sweep*13.)+HH*.48;
    c+=vec3(1.,.48,.07)*inner*step(.57,h)*bright*(2.5*bell(32.*d)+.35*bell(7.*d)+(.25+SN)*rim(d-.14-.07*B,.018));
    return c+mint*(1.+K)*bell(r*160.);
}
