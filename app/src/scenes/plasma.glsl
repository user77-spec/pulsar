vec3 plasma(vec2 p){
    vec2 u=rot(.19*T)*p;
    float w=.44*T+.34*D;
    vec2 a=sin(5.*u.yx+w+sin(4.*u+vec2(1.,2.)*w))*.15;
    u+=a*(1.+.25*B);
    vec3 m=texture(noiseTex,.57*u+vec2(.04*T,-.018*T)).rgb;
    float v=sin(9.*u.x+w)+cos(8.*u.y-1.2*w)+1.45*(m.r-.5)+.32*M;
    float f=abs(v);
    vec3 c=mix(vec3(.004,.012,.06),vec3(.37,.014,.024),smoothstep(-.3,.32,v));
    vec3 h=mix(vec3(.07,.35,1.),vec3(1.,.15,.015),smoothstep(-.12,.12,v));
    c+=h*(.62+.85*B)*bell(2.3*v)+vec3(1.,.7,.37)*(1.1+.94*K)*bell(13.*v);
    c+=h*(.4+.87*SN)*bell(36.*(f-.23-.1*spec(m.g)));
    c+=vec3(.97,.67,.19)*bell(18.*(f-1.12))*smoothstep(.25,.88,m.x)*(.75+HH);
    c+=sky(p+a*.21)*(.4+H);
    return c;
}
