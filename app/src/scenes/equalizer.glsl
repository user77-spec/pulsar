vec3 equalizer(vec2 p){
    float u=clamp(.5+p.x*.626,.0,.9999)*64.;
    float index=floor(u);
    float v=spec(index/63.);
    float x=abs(fract(u)-.5);
    float d=p.y+.209;
    float h=abs(d);
    float level=.047+.36*v+.08*B*step(index,12.)+.066*M+.038*H;
    float rows=floor(h*53.);
    float roof=floor(level*53.);
    float bg=.51+.49*sin(.31*index+.7*T);
    float tile=disc(x,.414)*disc(abs(fract(h*53.)-.5),.40)*step(abs(p.x),.796);
    vec3 col=mix(vec3(.016,.81,.98),vec3(.27,1.,.29),smoothstep(.0,.51,index/63.));
    col=mix(col,vec3(1.,.11,.03),smoothstep(.52,.98,index/63.));
    col=mix(col,vec3(1.,.78,.24),.32*smoothstep(.19,.62,h));
    vec3 c=vec3(.007,.009,.027)+sky(p)*.24;
    c+=col*.16*bell((h-level*.5)*7.)*(.46+bg);
    float lit=step(rows,roof);
    float cap=disc(abs(h-level-.059-.011*HH),.005);
    c+=tile*col*(.022+lit*(.64+.62*v+.57*K+.21*bg));
    c+=tile*col*(.92+1.23*H)*cap;
    c+=vec3(.81,1.,.92)*tile*lit*SN*bell((h-.56*FRONT)*22.);
    c*=d<0.?.49*bell(d*9.)*(.63+.34*sin(342.*d-.89*T)):1.;
    return c+col*bell(d*222.)*(.86+.58*SN);
}
