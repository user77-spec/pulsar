vec3 metro(vec2 p){
    p-=vec2(.13*sin(.32*T),.064*cos(.46*T));
    float r=length(p);
    vec2 u=fold(p,8.,.14*T+.34*sin(5.*r-.68*T)+.16*M);
    float d=max(.009,u.x),x=u.y/d;
    float z=-log(d)*3.2+1.4*T+1.27*D;
    float plane=floor(z),f=fract(z);
    vec3 color=mix(vec3(.01,.63,1.),vec3(1.,.036,.22),.5+.5*sin(plane*.91-.41*T));
    float v=spec(x*2.4);
    vec3 c=vec3(.01,.015,.056)+color*(.018+.074*v);
    float rails=bell(105.*(x-.394))+bell(170.*(x-.06));
    float window=step(.145,x)*step(x,.269)*step(.21,f)*step(f,.53);
    c+=color*((.54+.85*K)*rails+window*(.13+v*1.38)+.18*bell(18.*(x-.234)));
    float edge=abs(f-.09);
    c+=color*((2.+2.*SN)*bell(55.*edge)+(.37+B)*bell(10.*edge));
    c+=vec3(.63,.89,1.)*(rails+window)*bell(43.*(f-.46))*(2.+3.*HH);
    c*=smoothstep(.022,.25,d);
    return c+vec3(.36,.58,1.)*(.65+K)*bell(r*18.)+sky(p)*.34;
}
