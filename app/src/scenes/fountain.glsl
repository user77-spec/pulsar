vec3 fountain(vec2 p){
    float y=p.y+.306;
    float z=abs(y);
    vec3 c=vec3(.003,.022,.061)+sky(p)*.46;
    c+=vec3(.024,.23,.47)*bell((z-.106)*6.)*(.35+n(p*.45+.034*T));
    float x=abs(p.x);
    float nozzle=floor(x*11.+.5)/11.;
    float v=spec(nozzle*1.23);
    float high=.076+(.17+.37*v+.079*B)*(.67+.33*cos(11.*nozzle-2.*D));
    vec2 m=texture(noiseTex,vec2(p.x*2.7,z-.38*D)).rg;
    float jet=bell((x-nozzle+.017*(m.x-.5))*134.)*smoothstep(high+.02,high+.11,high*2.+.05-z);
    vec3 ice=vec3(.128,.68,1.),violet=vec3(.66,.071,1.);
    c+=mix(violet,ice,v)*jet*(.52+m.y+H);
    for(int i=0;i<5;i++){
        float k=float(i);
        float span=.368+.144*k+.052*M;
        float t=x/span;
        float arch=4.*t*(1.-t)*(.22+.092*k+.05*sin(1.43*T+k)+.048*B);
        float d=z-arch;
        float u=t-.55*D+.16*k;
        vec3 col=mix(ice,vec3(1.,.077,.59),k*.2);
        float ripple=sin(u*137.+k);
        float intensity=(.84+HH)*bell(4.*ripple)+.53;
        float spray=bell((d+.027*(m.y-.5))*138.);
        c+=col*(intensity*spray+.19*bell(44.*d))*(.75+SN*bell(5.*(FRONT-t)));
    }
    c+=ice*bell(13.*length(vec2(x,z)))*(1.+2.*K);
    return c*(y<0.?.34*(.36+m.y)*bell(z*5.):1.)+ice*bell(y*346.)*(.81+SN);
}
