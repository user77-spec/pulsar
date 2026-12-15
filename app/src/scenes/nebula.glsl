vec3 nebula(vec2 p){
    vec2 uv=rot(.17*sin(.12*T)+.51)*p;
    vec3 f=texture(noiseTex,.42*uv+vec2(.023*T,.018*D)).rgb;
    vec3 v=texture(noiseTex,uv*.38+.17*f.rg+vec2(.014*T,.12)).rgb;
    vec3 m=texture(noiseTex,.64*uv+(.18+.037*M)*v.rb-.014*D).rgb;
    float x=uv.x+.63*(v.x-.5)+.26*(m.g-.5)+.15*sin(6.*uv.y+.31*T);
    float shape=x-.06*B;
    vec3 ruby=vec3(1.,.046,.23),ice=vec3(.018,.58,1.);
    vec3 col=mix(ice,ruby,smoothstep(-.19,.25,shape));
    float dust=bell(shape*3.)*(.23+v.g)*(.18+m.x*m.z*3.);
    vec3 c=vec3(.015,.006,.053)+col*dust*(.78+f.x+.25*B);
    c+=vec3(.93,.39,.39)*bell((abs(shape)-.18)*49.)*(.33+m.g+SN)*m.b;
    c*=.14+.92*smoothstep(.21,.57,.58*abs(x)+m.r+.19*v.b-.16);
    c+=vec3(.62,.27,1.)*bell(6.*length(p))*(.5+K);
    c+=sky(p-.004*T)*(1.+dust)+col*star(uv+.036*v.rg)*(1.8+HH*2.4);
    vec2 q=p-vec2(.13*cos(.33*T),.117);
    c+=vec3(.45,.79,1.)*(bell(length(q)*80.)*3.1+bell(q.x*578.)*bell(q.y*10.)+bell(q.y*470.)*bell(q.x*4.))*(.9+H+SN);
    return c;
}
