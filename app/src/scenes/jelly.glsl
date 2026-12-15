vec3 jelly(vec2 p){
    vec3 aqua=vec3(.07,.94,1.),lilac=vec3(.52,.14,1.);
    float tide=.055*sin(T*.84);
    vec2 q=rot(.15*sin(.51*T)-.13)*(p-vec2(.075*sin(.43*T),.068+tide+.016*K));
    q.x*=1.+.11*sin(2.6*T)+.08*B;
    vec3 f=texture(noiseTex,p*vec2(.5,.18)-vec2(.016*T,.036*D)).rgb;
    vec3 c=vec3(.006,.029,.11)+vec3(.006,.27,.44)*(.4+f.g)*smoothstep(-.3,.65,p.y);
    c+=sky(p-vec2(.014*T,.024*D))*.37;
    float r=length(q*vec2(1.,1.19));
    float d=r-.24-.002*HH;
    float edge=q.y+.036+.014*sin(46.*q.x+T)+.006*sin(105.*q.x-.64*T);
    float a=atan(q.x,q.y+.082);
    float rib=cos(15.*a+1.6*sin(19.*r-T));
    float skirt=bell(edge*145.)*disc(abs(q.x),.236);
    float ms=disc(d,.0)*smoothstep(-.013,.002,edge);
    c+=mix(lilac,aqua,sat(.5+q.y*1.8))*(.18+.46*bell(d*23.)+.29*bell(4.*(rib-.92)))*ms;
    c+=aqua*(.31+1.4*bell(d*141.))*smoothstep(-.015,.012,edge)*bell(d*30.)*(.95+.72*SN);
    c+=vec3(1.,.39,.89)*(1.+H)*skirt;
    c+=lilac*(.6+SN)*bell(q.y*18.)*bell(q.x*7.);
    float wave=sin(15.*q.y+D*1.6);
    for(int i=0;i<7;i++){
        float j=float(i)-3.;
        float phase=j*1.617;
        float u=q.x-.044*j-.041*wave-.027*sin(q.y*(15.+j)+phase+T*1.8)-q.y*.16;
        u-=.008*M*sin(phase+26.*q.y);
        float g=bell(210.*u)+.21*bell(55.*u);
        float mt=smoothstep(-.65+.018*j*j,-.08,q.y)*(1.-smoothstep(-.055,.018,q.y));
        float shine=bell((q.y+.48*FRONT)*25.)*SN;
        c+=mix(aqua,lilac,.5+.49*cos(phase))*g*mt*(.77+.34*sin(42.*q.y+phase+D*4.)+.85*shine);
    }
    return c+aqua*star(q*.95-.044*T)*ms*(1.+1.5*HH)+vec3(.12,.078,.24)*bell(3.3*r);
}
