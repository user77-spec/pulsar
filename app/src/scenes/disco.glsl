vec3 disco(vec2 p){
    float r=length(p);
    float R=.276+.009*B;
    float a=atan(p.y,p.x);
    float ray=sin(9.*a+1.18*D+.67*sin(a*5.+T));
    vec3 purple=vec3(.52,.081,1.),blue=vec3(.041,.61,1.);
    vec3 c=mix(blue,purple,sat(.5+p.x))*bell(4.*r)*(.26+.76*bell(ray*5.))*(.82+M);
    c+=sky(p)*.81+vec3(.036,.008,.086);
    vec2 q=rot(-.17+.08*sin(.49*T))*p/R;
    float z=sqrt(max(.0,1.-dot(q,q)));
    vec2 uv=vec2(atan(q.x,z)*6.366+.97*D,asin(clamp(q.y,-1.,1.))*6.366);
    vec2 cell=floor(uv);
    vec2 f=abs(fract(uv)-.5);
    float seed=hash12(cell);
    float v=spec(fract(.47*cell.x+.16*cell.y));
    float shine=bell(3.2*sin(1.84*seed+q.x*3.3+q.y*2.1-.78*T));
    vec3 col=hue(.12*q.y+.15*q.x+.33*seed+.065*T+.38);
    vec3 ball=col*(.18+.48*v+shine*(1.4+H)+.36*seed);
    ball+=vec3(.89,.94,1.)*shine*shine*(.7+HH);
    ball*=1.-smoothstep(.388,.503,max(f.x,f.y));
    c=mix(c,ball,disc(r,R));
    c+=purple*(.4+SN)*bell((r-R)*46.)+blue*bell((r-R)*268.);
    for(int j=0;j<4;j++){
        float k=float(j);
        vec2 u=p-vec2(.226*sin(.61*D+1.71*k),.126*cos(2.64*k+.64*T));
        float flare=bell(u.x*446.)*bell(u.y*13.)+bell(u.y*478.)*bell(u.x*9.);
        c+=vec3(.76,.91,1.)*(flare+2.*bell(length(u)*64.))*(.6+K+.75*SN);
    }
    return c;
}
