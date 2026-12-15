vec3 terrain(vec2 p){
    float t=.061*T+.077*D;
    float v=spec(abs(p.x)*1.18);
    vec3 c=sky(p)*.68+vec3(.15,.07,.49)*bell((p.y-.07)*6.)*(.6+n(p*.5+t));
    float y=.1-p.y;
    float lift=(sin(p.x*6.+t*9.)*.047+.036*cos(p.x*11.-T)+.062*B+.029*v);
    y+=lift+.109*smoothstep(.077,.85,abs(p.x));
    c+=vec3(.075,.87,.82)*bell(y*46.)*(.47+SN);
    if(y>.0){
        float z=.58/(y+.074);
        vec2 uv=vec2(p.x*z,z+t*5.)*7.;
        vec2 g=abs(fract(uv+.5)-.5);
        float h=texture(noiseTex,.046*uv+vec2(0.,.038*T)).x;
        vec3 green=mix(vec3(.084,.91,.71),vec3(.63,.17,1.),smoothstep(.21,.56,y));
        float d=abs(g.x),l=g.y;
        float wire=bell(d*31.)+bell(l*max(6.,35.-6.*z));
        c=c*.21+green*((.24+1.1*h+.32*M)*wire+(.96+2.34*HH)*bell(length(g)*9.)+.072);
        c+=vec3(.4,.69,1.)*SN*bell(34.*(y-.57*FRONT));
    }
    return c;
}
