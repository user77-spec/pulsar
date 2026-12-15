vec3 helix(vec2 p){
    vec2 q=rot(-.24+.12*sin(.29*T))*p;
    float phase=9.18*q.x-1.17*D;
    q.y+=.049*sin(4.8*q.x+.7*T);
    vec3 c=vec3(.028,.008,.091)+sky(rot(.018*T)*p)*.49;
    vec3 c1=vec3(.066,.87,1.),c2=vec3(1.,.10,.49);
    float amp=.16+.018*B+.013*M;
    float grid=q.x*36.-D*1.55;
    float dx=(fract(grid)-.5)/36.;
    float sp=phase-dx*9.18;
    float ty=amp*sin(sp);
    float k=bell(dx*510.)*(1.-smoothstep(abs(ty),abs(ty)+.004,abs(q.y)));
    vec3 bridge=mix(c1,c2,sat(.5-1.9*q.y*sign(ty)));
    c+=bridge*(.22+spec(fract(.037*floor(grid)))+.49*HH)*k;
    c+=vec3(.15,.051,.25)*bell(3.6*q.y);
    for(int i=0;i<2;i++){
        float s=i==0?1.:-1.;
        vec3 col=i==0?c1:c2;
        float d=q.y-amp*sin(phase)*s;
        float z=.55+.45*cos(phase)*s;
        float bead=length(vec2(dx,q.y-ty*s));
        float hot=bell((q.x+1.-FRONT*2.)*8.)*SN;
        c+=col*(.25+.72*z)*(.46*bell(d*23.)+1.35*bell(d*202.));
        c+=mix(col,vec3(1),.47)*bell(bead*(265.-134.*z))*(.7+2.*z+.92*HH+hot*3.);
        c+=col*(.24+K*.2+.65*hot)*bell(d*6.);
    }
    return c;
}
