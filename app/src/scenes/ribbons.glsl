vec3 ribbons(vec2 p){
    vec3 c=vec3(.012,.008,.056)+sky(p*.78)*.42;
    for(int i=0;i<5;i++){
        float k=float(i);
        float u=p.x*3.1+1.051*k+.77*T;
        float angle=u+sin(2.2*p.x-.72*D)+.4*M;
        float y=p.y-(.191+.052*B)*sin(u)-.063*sin(5.5*p.x-.73*T+.31*k);
        float halfWidth=.008+abs(cos(angle))*(.086+.024*M);
        float v=y/halfWidth;
        float edge=1.-abs(v);
        float glitter=.63+.37*sin(61.*v+.17*D);
        float sheen=bell((v+.48*sin(u*1.8)) *4.);
        vec3 col=mix(vec3(.071,.33,1.),vec3(1.,.027,.272),k*.25);
        vec3 fabric=col*(.19+.44*glitter+.51*sheen+.36*sin(angle)+.26*B);
        fabric+=vec3(1.,.58,.29)*(.37+H)*sheen;
        c=mix(c,fabric,.82*smoothstep(-.04,.04,edge));
        c+=col*bell((abs(y)-halfWidth)*265.)*(.76+HH+K*.63);
        c+=col*.17*bell(y*8.);
        c+=vec3(1.,.83,.69)*SN*bell(y*11.)*bell((p.x+.9-1.8*FRONT)*8.);
    }
    return c;
}
