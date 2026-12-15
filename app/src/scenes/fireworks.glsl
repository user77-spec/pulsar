vec3 fireworks(vec2 p){
    vec3 c=vec3(.018,.008,.063)+sky(p)*.58;
    for(int j=0;j<5;j++){
        float k=float(j);
        float t=.48*D+k*.391;
        float turn=floor(t);
        float f=fract(t);
        float seed=hash12(vec2(k,turn));
        vec2 center=vec2((k-2.)*.321+.22*(seed-.5),.036+.29*(hash12(vec2(turn,k+.3))-.5));
        vec2 q=p-center+vec2(.019*f,.229*f*f);
        float r=length(q);
        float a=atan(q.y,q.x)/TAU+.5;
        float rays=48.+floor(seed*33.);
        float id=floor(a*rays);
        float spread=hash12(vec2(id,k+turn));
        float velocity=.214+.311*spread+.056*B;
        float radius=f*(1.88-f)*velocity;
        float d=r-radius;
        float ray=(fract(a*rays)-.5)*r/rays*TAU;
        float tail=bell((d+.037*f)*27.)*(1.-smoothstep(-.008,.009,d));
        float glitter=sq(sin(245.*r+7.*f+25.*spread));
        float v=bell(ray*423.)*(tail*(.63+.53*M+glitter*HH)+bell(194.*d)*(1.27+H));
        vec3 col=hue(seed+.15*turn+.22*k);
        float bright=smoothstep(.0,.046,f)*(1.-smoothstep(.55,1.,f));
        c+=col*(v*1.89+.15*bell(14.*d)+bell(r*9.)*.33)*bright*(1.+SN);
        c+=mix(col,vec3(1.),.43)*bell(r*51.)*bell(f*8.)*(3.+K);
    }
    return c;
}
