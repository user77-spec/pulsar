vec3 volcano(vec2 p){
    vec3 ember=vec3(1.,.117,.018),lava=vec3(1.,.53,.072);
    float x=p.x+.028*sin(.17*T);
    float y=p.y-.045;
    float r=length(vec2(x,y));
    vec3 cloud=texture(noiseTex,vec2(p.x*.51-.012*T,p.y*.82-.03*D)).rgb;
    float ridge=.075-max(abs(x)-.061,0.)*.53+.015*cloud.g+.029*n(vec2(x*.78,.57));
    float dist=p.y-ridge;
    float ash=bell(x*5.)*(.25+cloud.g)*bell((y-.14)*4.);
    vec3 c=vec3(.05,.014,.12)+ember*(.074+(1.18+.54*M)*ash)+sky(p)*.14;
    c+=ember*cloud.r*cloud.b*.72;
    float flame=abs(x+.037*(cloud.g-.5)+.036*sin(13.*y-T)*y);
    float jet=bell(flame*15.)*(1.-smoothstep(.0,.33+.09*K,y));
    c+=lava*(2.5*cloud.b+.4)*jet*(1.1+SN);
    c+=ember*(.42+1.1*K)*bell(6.*r);
    vec2 slope=vec2(x/(.26+max(.0,-dist)*2.3),dist+.071*D);
    vec3 f=texture(noiseTex,slope*.48+cloud.gr*(.048+.009*M)).rgb;
    float river=abs(f.r-.54+.35*(f.b-.51));
    vec3 rock=vec3(.023,.009,.033)+f.b*vec3(.072,.007,.008);
    rock+=ember*(.32+bell(7.*x))*bell(river*29.)*(.52+f.g+B);
    rock+=lava*bell(river*115.)*(.27+f.g+SN*.84)*bell(x*3.);
    c=mix(rock,c,smoothstep(-.002,.002,dist));
    c+=lava*bell(dist*240.)*(.1+1.8*bell(10.*x));
    c+=lava*(.7+K)*bell(r*21.);
    float motes=star(p*vec2(1.36,.88)-vec2(.014*T,.21*D));
    return c+vec3(1.,.43,.076)*motes*(.45+HH+AIR)*(.46+ash*2.1);
}
