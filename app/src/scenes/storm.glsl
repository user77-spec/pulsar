vec3 storm(vec2 p){
    vec3 mist=texture(noiseTex,p*vec2(.33,.68)+vec2(.012*T,.021*T)).rgb;
    vec3 haze=texture(noiseTex,p*.54+(.08+.024*M)*mist.gr-.012*T).rgb;
    vec3 violet=vec3(.36,.092,1.),ice=vec3(.54,.84,1.);
    float weight=sat(mist.g+haze.x-.44);
    vec3 c=vec3(.018,.004,.069)+violet*(.19+.44*mist.x)*weight;
    float y=p.y+.17;
    float flash=.38+.34*sq(sin(1.85*D))+.89*SN+.24*K;
    vec3 noise=texture(noiseTex,vec2(.071*D,y*.94)).rgb-.5;
    float x=p.x-(.16+.043*M)*y+.23*sin(.48*D)+.24*noise.r+.083*noise.g+.054*noise.b;
    for(int i=0;i<4;i++){
        float j=float(i),side=mod(j,2.)*2.-1.;
        float start=.18+.083*j;
        float dx=x+side*j*(y-start)*.48+.038*j*noise.g;
        float reach=i==0?1.:1.-smoothstep(start-.011,start+.04,y);
        float intensity=flash*reach/(1.+.69*j);
        c+=ice*intensity*(2.8*bell(dx*497.)+.45*bell(dx*87.));
        c+=violet*.49*intensity*bell(17.*dx);
    }
    c+=ice*(.09+.37*SN)*weight*bell(x*4.);
    c+=sky(p)*.25;
    for(int i=0;i<3;i++){
        float j=float(i);
        float z=hill(p.x+.014*j,1.+j)*.62-.091*j-.212;
        vec3 m=vec3(.023,.022,.11)*(1.4-.6*j);
        c=mix(m,c,smoothstep(z-.002,z+.002,p.y));
        c+=violet*bell((p.y-z)*372.)*(.28+.48*HH+.29*B);
    }
    return c;
}
