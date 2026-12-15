vec3 prism(vec2 p){
    float r=length(p);
    vec2 q=fold(p,10.,.128*T+.12*D);
    q.x-=.155+.031*B;
    q=rot(.25*T)*q*(8.+1.74*M);
    vec2 u=vec2(q.x-q.y*.57735,q.y*1.1547);
    u+=vec2(.23*D,-.27*T);
    vec2 f=fract(u);
    float s=step(1.,f.x+f.y);
    vec2 k=floor(u)+s*.5;
    f=mix(f,1.-f,s);
    float d=min(min(f.x,f.y),1.-f.x-f.y);
    float h=hash12(k),v=spec(h);
    vec3 color=hue(.12*T+.38*h+r*.78);
    color*=color;
    vec3 c=color*(.14+.91*v+.51*SN)*smoothstep(.013,.061,d);
    c+=color*(.14+M*.5)*bell(d*12.)+vec3(1.,.77,.47)*(.42+.7*HH)*bell(91.*d);
    c+=vec3(.95,.57,.23)*(.19+.47*K)*bell((d-.16)*82.);
    c+=color*(.6+.99*H)*bell(9.*r);
    return c*(.95+.38*n(p*.47));
}
