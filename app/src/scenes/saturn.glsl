vec3 saturn(vec2 p){
    vec2 q=rot(-.34+.09*sin(.21*T))*p;
    float r=length(q),R=.236+.009*B;
    float z=sqrt(max(0.,R*R-r*r));
    vec3 norm=vec3(q,z)/R;
    vec3 light=vec3(-.72,.57,.405);
    float lit=sat(dot(norm,light));
    vec3 amber=vec3(1.,.55,.22),blue=vec3(.11,.35,1.);
    vec3 c=sky(p*.78)*.86+blue*(.1+.44*n(p*.28))*bell((p.y+.26*p.x)*4.);
    vec3 gas=texture(noiseTex,vec2(.24*q.x-.035*D,.83*norm.y+.18*z+.008*M)).rgb;
    float bandsGas=sin(52.*norm.y+9.*gas.x+1.6*gas.b+.41*M);
    vec3 cloud=mix(vec3(.48,.16,.047),vec3(1.42,.97,.56),sat(.23+gas.r+.24*bandsGas));
    float shadow=smoothstep(.010,.019,abs(q.y-.056+.36*z));
    vec3 body=vec3(.017,.014,.042)+cloud*(.022+lit*(.7+gas.g*.8)*(.57+.43*shadow));
    body+=blue*(1.-sat(z/R))*sat(q.x*4.)*.28;
    c=mix(c,body,disc(r,R));
    c+=mix(amber,blue,sat(.5+2.*q.x))*bell(183.*(r-R))*(.36+SN+.46*lit);
    float pitch=.33+.063*sin(.43*T)+.011*M;
    vec2 u=vec2(q.x,q.y/pitch);
    float d=length(u);
    float mask=smoothstep(.298,.309,d)*(1.-smoothstep(.555,.57,d))*(1.-disc(r,R)*step(0.,q.y));
    mask*=1.-.91*disc(abs(d-.452),.011);
    vec3 grit=texture(noiseTex,vec2(d*4.6,.02*T+u.y*.18)).rgb;
    float ring=.22+grit.r*grit.b+.14*sin(415.*d+3.*grit.g)+.19*bell((d-.375)*35.);
    float sweep=bell((d-.29-.28*FRONT)*65.);
    c+=mask*mix(amber,vec3(.52,.77,1.),smoothstep(.41,.5,d))*ring*(1.15+1.34*spec((d-.29)*3.6)+2.5*sweep*SN+.34*K);
    c+=mask*vec3(1.,.76,.49)*(.42+H+HH)*bell(580.*(d-.527-.002*HH));
    return c;
}
