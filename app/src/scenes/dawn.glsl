vec3 dawn(vec2 p){
    vec2 q=rot(.133*sin(.29*T)-.156)*p;
    float d=length(q+vec2(0.,1.38))-1.43;
    float x=.31*sin(.22*T);
    vec2 sun=vec2(x,sqrt(1.43*1.43-x*x)-1.38+.011+.014*K+.017*sin(.41*T));
    float r=length(q-sun);
    vec3 gold=vec3(1.,.47,.112),aqua=vec3(.04,.53,1.);
    vec3 c=sky(p*.73)*.86+vec3(.005,.011,.058);
    c+=aqua*.35*bell(d*7.)+gold*(1.4+B)*bell(8.*r);
    c+=vec3(1.,.88,.5)*bell(r*38.)*(6.+K);
    c+=gold*bell((q.y-sun.y)*310.)*bell((q.x-x)*2.8)*(1.73+SN);
    float z=sqrt(max(.0,-d))*.85;
    vec2 uv=vec2(q.x*.38+.019*D,z+.055*sin(q.x*5.+T*.14));
    vec3 land=texture(noiseTex,uv*.72).rgb;
    vec3 cloud=texture(noiseTex,uv*1.1+vec2(.005*T,.13)).rgb;
    float coast=bell((land.x-.535)*18.);
    float cities=star(uv*1.28+.03*land.gb)*coast;
    vec3 earth=vec3(.007,.03,.095)*(.38+land.g)+vec3(.062,.16,.31)*smoothstep(.42,.82,cloud.x+.14*cloud.b+.09*M);
    earth+=gold*(cities*(7.+HH*7.)+.12*coast*land.z)*(1.+.49*H);
    earth+=gold*bell(8.*(q.x-x))*bell(9.*d)*(.36+.6*cloud.g);
    c=mix(earth,c,smoothstep(-.001,.002,d));
    c+=aqua*bell(74.*d)*(.88+.56*M+SN)+vec3(.63,.91,1.)*bell(501.*d)*(1.4+K);
    return c;
}
