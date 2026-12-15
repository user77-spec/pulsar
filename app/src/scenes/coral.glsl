vec3 coral(vec2 p){
    vec2 q=rot(.085*T)*p*(1.52-.036*B);
    float scale=1.;
    float trap=1.;
    float depth=0.;
    vec2 off=vec2(.94+.12*cos(.147*T),.86+.13*sin(.21*T));
    for(int i=0;i<8;i++){
        q=abs(q)-off;
        float f=(1.22+.15*sin(.36*T)+.008*M)/max(.07,dot(q,q));
        q*=f;scale*=f;
        q=rot(.42+.19*cos(.21*T))*q;
        trap=min(trap,abs(length(q)-1.27));
        depth+=min(1.,f*.24);
    }
    float d=abs(length(q)-1.)/max(.001,scale);
    float x=trap*26.;
    vec3 base=mix(vec3(.046,.15,.75),vec3(.014,1.,.58),sat(.29*depth-.51));
    vec3 c=base*(.067+.78*bell(x)+.62*bell(d*300.));
    c+=vec3(.7,1.,.43)*(.77*bell(x*5.)+.65*bell(d*1300.))*(.62+H);
    float pulse=spec(sat(length(p)*1.21));
    float ring=bell((length(p)-.08-.74*FRONT)*12.);
    float vein=bell((d-.0023-.0016*AIR)*1200.);
    c+=vec3(.54,.94,1.)*vein*(.28*H+.38*HH+.22*pulse);
    c+=vec3(.76,.63,.12)*(.09+.81*ring)*SN*(bell(x)+bell(d*220.));
    c+=vec3(.36,.11,.46)*bell(x*2.)*(M+.62*HH);
    return c*(.5+.43*bell(1.7*length(p)))+sky(p)*.39;
}
