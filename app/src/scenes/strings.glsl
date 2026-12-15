vec3 strings(vec2 p){
    vec3 c=vec3(.018,.009,.056)+sky(p)*.44;
    float envelope=bell(p.x*1.34);
    float amp=spec(abs(p.x)*1.19);
    float a=6.1*p.x+D*.93;
    float u=sin(a*.71+.52*T),v=sin(a*1.61+.43*T);
    float y=p.y-.122*u-.074*v-.04*sin(p.x*2.3+T);
    float h=.04+.173*envelope*(B+.32+.31*K)+(.043-.036*smoothstep(.25,.65,abs(p.x)))*amp;
    float b=3.27*p.x+.71*T;
    for(int i=0;i<4;i++){
        float j=float(i);
        float offset=h*sin(b+j*1.62+.26*M)+.003*(j-1.5)*HH;
        float d=y-offset;
        float width=.021+(.055+.026*M)*(.5+.5*cos(1.7*b-j));
        float strands=abs(fract(d/width*5.+.23*T+.23*AIR)-.5);
        float val=(bell(strands*14.)*.7+.11)*bell(d/width);
        vec3 tint=.52+.48*cos(vec3(.2,2.1,4.1)+j*1.6+.97*p.x+.21*T);
        tint*=tint;
        c+=tint*(1.6*val+.48*bell(d*16.))+(tint+.38)*bell(d*392.)*1.46;
        float glint=bell((abs(p.x)-.98*FRONT)*8.);
        c+=(tint+.38)*val*(.74*H+.73*HH+SN*(.2+1.82*glint));
        c+=vec3(.42,.73,1.)*HH*bell((d-.006)*480.);
    }
    return c+vec3(.055,.063,.13)*envelope;
}
