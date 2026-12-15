vec3 membrane(vec2 p){
    vec2 q=p;
    float r=length(q),a=atan(q.y,q.x);
    float thump=.019*B+.023*K;
    vec3 gold=vec3(1.,.45,.052);
    vec3 grid=vec3(.033,.037,.048)*(.58+.48*cos(p.x*436.)*cos(p.y*436.));
    vec3 c=grid+gold*bell((r-.396)*14.)*(.095+SN*.26);
    c=mix(c,vec3(.045,.054,.078)+vec3(.09)*sin(2.*a)*sin(2.*a),disc(r,.396));
    float bolts=length(vec2(r-.367,.36*sin(4.*a)));
    c=mix(c,vec3(.009)+vec3(.56)*bell((bolts-.014)*510.),disc(bolts,.019));
    float v=spec(abs(a)/PI);
    c+=gold*(.18+v*1.27+HH)*bell((r-.398-.028*v)*390.);
    vec3 rubber=vec3(.033,.044,.058)*(.81+.59*cos(a-1.42));
    rubber+=vec3(.31,.38,.48)*bell((r-.303+.013*K)*100.)*(.61+.56*cos(a*3.+T*.44));
    c=mix(c,rubber,disc(r,.339));
    float ridge=.32+.27*sin(r*403.-B*4.)+.18*sin(89.*r-2.*D);
    vec3 cone=gold*(.57+ridge*.42+.21*cos(a-.35))*(.54+.33*sin(12.*r-1.2*M)+.26*B);
    cone+=gold*bell((r-.123-.139*FRONT)*92.)*SN;
    c=mix(c,cone,disc(r,.263+.007*K));
    float cap=.115+thump;
    vec2 shine=q-vec2(-.034,.052);
    c=mix(c,vec3(.007,.009,.016)+vec3(.39,.46,.56)*bell(length(shine)*18.),disc(r,cap));
    c+=gold*(.44+SN+H)*bell((r-.334)*680.)+gold*bell((r-cap)*394.)*(.29+1.21*K);
    return c;
}
