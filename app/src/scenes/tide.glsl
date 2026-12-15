vec3 tide(vec2 p){
    float horizon=-.08;
    float y=p.y-horizon;
    vec2 moon=vec2(-.14+.09*sin(.25*T),.13+.02*M);
    vec2 q=p-moon;
    vec3 blue=vec3(.026,.37,1.), ice=vec3(.56,.96,1.);
    float r=length(q);
    vec3 cloud=texture(noiseTex,vec2(.31*p.x+.009*T,p.y*.9)).rgb;
    vec3 c=vec3(.012,.018,.091)+sky(p)*.61+blue*(.12+cloud.g*.57)*bell(4.2*r);
    float orb=.094+.008*B;
    c+=ice*(.17*bell(10.*r)+(.035+.47*SN)*bell((r-orb)*56.));
    c+=ice*(1.45+.43*cloud.y+.54*K)*disc(r,orb);
    c+=vec3(.22,.1,.38)*(.44+cloud.r)*bell(y*9.);
    float land=.017+.21*smoothstep(.17,.86,abs(p.x+.12))*n(vec2(p.x*.36,.148));
    c=mix(vec3(.009,.024,.072),c,smoothstep(land,land+.002,y));
    if(y<0.){
        float z=-y;
        vec2 st=vec2(q.x*.37/(.47+z),.88*log(.09+z)-.20*D);
        vec3 rip=texture(noiseTex,st).rgb;
        float mirror=q.x+.41*(rip.g-.5)*(.16+z);
        float top=bell(mirror*9.);
        c=vec3(.014,.049,.13)*(.41+rip.r)+blue*top*.43;
        c+=ice*(.61+2.1*H)*top*smoothstep(.56,.89,rip.g);
        c+=blue*bell(z*7.)*(.25+rip.b)*.51;
        float foam=smoothstep(.66,.95,rip.r+.1*rip.b);
        c+=vec3(.016,1.,.89)*foam*(.12+.74*z+1.38*SN*bell((z-.46*FRONT)*17.));
        c+=ice*HH*top*pow(rip.b,6.)*2.6;
    }
    return c+ice*.42*bell(y*456.);
}
