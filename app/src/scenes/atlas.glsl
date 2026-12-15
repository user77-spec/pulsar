vec2 atlasPoint(vec2 id){
    vec2 seed=vec2(hash12(id),hash12(id+12.1));
    return .5+(.3+.068*M)*sin(seed*TAU+.36*T);
}
vec3 atlas(vec2 p){
    vec2 u=rot(.062*sin(.25*T))*p*5.7+vec2(.13*D,.045*T);
    vec3 c=vec3(.007,.018,.055)+sky(p-.017*T)*.65;
    c+=vec3(.036,.14,.32)*n(p*.35+T*.01)*bell((p.y-.36*p.x)*4.);
    vec2 id=floor(u),f=fract(u);
    for(int i=0;i<4;i++){
        vec2 o=vec2(i%2,i/2)-1.;
        vec2 a=o+atlasPoint(id+o);
        vec2 q=f-a;
        float h=hash12(id+o+.287);
        vec3 col=mix(vec3(.14,.79,1.),vec3(1.,.57,.14),smoothstep(.55,.95,h));
        for(int j=0;j<2;j++){
            vec2 e=j==0?vec2(1.,0.):vec2(0.,1.);
            vec2 v=e+o+atlasPoint(id+o+e)-a;
            float t=clamp(dot(q,v)/dot(v,v),0.,1.);
            float d=length(q-v*t);
            float strength=1.-smoothstep(.81,1.35,length(v));
            c+=col*strength*(.59+1.4*SN*bell((t-FRONT)*6.))*bell(104.*d);
        }
        float r=length(q);
        float b=spec(h);
        c+=col*bell(12.*r)*(.43+b+HH)+vec3(.9,.95,1.)*bell(65.*r)*(1.5+2.*b+H);
        c+=col*step(.76,h)*bell((r-.106-.035*B)*119.)*(.66+K);
    }
    return c;
}
