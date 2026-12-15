vec3 mandala(vec2 p){
    float r=length(p);
    vec2 q=fold(p,10.,.069*T+.032*M);
    float ang=atan(q.y,q.x);
    vec3 violet=vec3(.33,.013,.76), amber=vec3(1.,.43,.07);
    vec3 c=violet*(.13+.39*bell((r-.24)*7.));
    vec2 f=q*(2.8-.13*B-.07*K+.18*sin(.24*T));
    float weight=1.;
    for(int i=0;i<6;i++){
        f=rot(1.09+.22*sin(.31*T)+.045*M)*(abs(f)-vec2(.48,.18));
        float d=length(f)-.36-.027*sin(.44*T+float(i));
        float edge=bell(d*(129.-24.*HH))+.29*bell(d*28.);
        float twin=bell((abs(d)-.019-.006*AIR)*198.);
        c+=twin*(.23*H+.55*HH)*vec3(1.,.65,.33);
        vec3 tint=mix(amber,vec3(1.,.045,.27),.5-.5*cos(float(i)*1.29+.48*T));
        c+=weight*(tint*(edge*1.45+.07*bell(d*8.))+vec3(.95,.65,.31)*edge*edge);
        f*=1.38;
        weight*=.85;
    }
    float pulse=spec(ang*3.16);
    float petal=r-.276-(.112+.017*M)*cos(10.*ang)-.023*B-.009*pulse;
    float flash=bell((r-.10-.49*FRONT)*15.);
    c+=vec3(1.,.46,.13)*SN*(.18+1.3*flash)*(.17+bell(petal*65.)+c);
    c+=vec3(1.,.66,.43)*HH*bell((petal+.006)*410.);
    c+=amber*(2.*bell(petal*450.)+.25*bell(petal*51.));
    c+=vec3(1.,.33,.02)*bell((r-.13-.038*pulse)*435.);
    c*=.28+.72*(1.-smoothstep(.38,.76,r));
    return c+(.44+.53*K)*amber*bell(19.*r)*6.+sky(p)*.35;
}
