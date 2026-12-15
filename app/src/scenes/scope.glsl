vec3 scope(vec2 p){
    vec2 q=p*(1.+.147*dot(p,p));
    vec2 g=abs(fract(q*10.+.5)-.5);
    vec3 mint=vec3(.069,1.,.42);
    vec3 c=vec3(.008,.047,.044)+mint*(.084*bell(min(g.x,g.y)*72.)+.21*bell(min(abs(q.x),abs(q.y))*422.));
    c+=mint*.042*n(q*.91-.032*T);
    float x=q.x;
    float lead=.5+.5*cos(.7*D+2.*x);
    float width=.092+.109*B+.034*M;
    float signal=sin(x*21.-3.2*D)+.53*sin(x*39.+2.7*T)+.27*sin(x*113.-1.9*T);
    float band=spec(sat(.5+.59*x));
    float mainY=width*signal*(.31+.93*band)+.047*(band-.31);
    float d=q.y-mainY;
    c+=mint*(bell(d*52.)*.59+bell(d*237.)*1.67)*(.62+lead+.52*K);
    c+=vec3(.69,1.,.84)*bell(d*476.)*(.67+SN);
    float h=.249+.04*M+.052*band+.08*H;
    float b=abs(q.y)-h-.014*sin(76.*x+5.*D);
    c+=vec3(.076,.77,.91)*(.28+HH+.29*H)*bell(b*312.);
    float mark=abs(fract(.69*D-.57*x+.5)-.5);
    c+=mint*(.3+SN)*(bell(mark*292.)+.36*bell(31.*mark));
    c+=vec3(.73,.97,.72)*bell(d*66.)*bell((x+.94-1.88*FRONT)*18.)*(2.*SN);
    return c*(.91+.14*cos(q.y*1141.))*bell(length(q)*.86);
}
