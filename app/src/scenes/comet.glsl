vec3 comet(vec2 p){
    vec2 u=rot(-.39+.08*sin(.24*T))*p+vec2(.29+.085*sin(.46*D),.015);
    float r=length(u),x=max(.0,u.x);
    vec3 c=vec3(.003,.011,.036)+sky(p-vec2(.052,.026)*D);
    vec3 ice=vec3(.088,.77,1.),fire=vec3(1.,.235,.06);
    c+=vec3(.06,.018,.22)*n(p*.61-.008*T);
    float width=.021+x*(.113+.036*M);
    vec3 f=texture(noiseTex,vec2(.83*x-.21*D,.13*u.y/width+.031*T)).rgb;
    float v=(u.y-.051*sin(7.*x-2.*D)*x-.081*x*x)/width+1.05*(f.g-.5);
    float spine=bell(v*2.7),fog=bell(v*.76);
    float fade=smoothstep(-.018,.032,u.x)*bell(x*1.72);
    float streak=bell(sin(16.*v+7.*f.x+1.2*D)*3.9);
    c+=ice*fade*(spine*(1.48+K)+fog*(.31+f.x+streak*(.7+HH)));
    c+=fire*fade*bell((v+1.5+x)*2.8)*(.75+f.b+.65*M+SN);
    c+=vec3(.72,.93,1.)*fade*fog*(SN*1.84*bell(10.*(x-.97*FRONT))+star(vec2(.4*x-.19*D,u.y*1.57))*(2.+5.*H));
    c+=ice*(1.+K)*bell(12.*r)+vec3(1.,.81,.55)*bell(49.*r)*(4.3+2.*B);
    c+=vec3(.69,.86,1.)*bell((u.y+.1*u.x)*553.)*bell(6.*u.x)*(.68+SN);
    return c;
}
