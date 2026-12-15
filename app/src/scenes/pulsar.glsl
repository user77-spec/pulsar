vec3 pulsar(vec2 p){
    vec2 q=rot(-.53+.22*sin(.36*T))*p;
    float r=length(q),y=abs(q.y);
    vec3 aqua=vec3(.041,.72,1.),purple=vec3(.41,.075,1.);
    vec3 c=sky(p*.87)+vec3(.022,.008,.072);
    float slope=.27*sin(D*1.4)+.076*M;
    float v=(q.x-slope*q.y)/(.021+y*(.096+.039*B));
    vec3 f=texture(noiseTex,vec2(.091*v,.91*y-.41*D)).rgb;
    c+=purple*(.57+.81*f.g)*bell(v*.38);
    c+=aqua*(1.1+SN+2.*f.x)*bell((v+f.g-.5)*1.8);
    c+=vec3(.72,.95,1.)*bell(v*6.)*(1.+K+.86*f.z);
    float d=length(q*vec2(1.,4.7));
    float rings=sin(91.*d+sin(25.*d-1.6*T)+2.14*D);
    c+=mix(purple,aqua,f.r)*bell(4.2*d)*(.41+2.*bell(rings*6.)*(1.+HH));
    c+=aqua*bell(75.*(r-.12-.45*FRONT))*SN;
    c+=purple*(1.3+M)*bell(8.*r);
    c+=vec3(.94,.88,1.)*bell(36.*r)*(5.3+3.*B);
    c+=vec3(.78,.93,1.)*bell(495.*q.y)*bell(4.*q.x)*(.69+H+K);
    return c;
}
