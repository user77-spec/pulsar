vec3 city(vec2 p){
    float water=1.-step(-.155,p.y);
    vec2 q=vec2(p.x,abs(p.y+.155));
    vec3 wave=texture(noiseTex,p*vec2(.83,7.)+vec2(.015*T,.086*T)).rgb;
    q.x+=(wave.y-.5)*water*(.015+.15*q.y+.043*B);
    q.y+=water*(wave.z-.5)*.019;
    vec2 u=q-vec2(.18,.37+.018*B);
    vec3 c=mix(vec3(1.,.112,.194),vec3(.033,.007,.128),smoothstep(.08,.62,q.y));
    c+=sky(q)*.64+vec3(1.,.47,.156)*(.8+K)*bell(length(u)*6.);
    c+=vec3(1.,.77,.32)*disc(length(u),.117+.006*K)*(1.+.65*M);
    for(int j=0;j<3;j++){
        float k=float(j);
        vec2 b=(q+vec2(.013*T+.007*D,0.))*(25.-k*7.);
        float id=floor(b.x),f=fract(b.x),rnd=hash12(vec2(id,k));
        float h=(.08+.37*rnd*rnd)*(1.-.25*k)+.041*spec(rnd);
        float roof=h-q.y;
        if(roof>0. && f<.95){
            vec3 lights=mix(vec3(.034,.7,1.),vec3(1.,.13,.19),rnd);
            vec2 w=b*vec2(6.,9.);
            vec2 cell=fract(w);
            float on=hash12(floor(w)+3.*k);
            c=vec3(.066,.023,.15)*(1.3-.5*k)+lights*(.06*step(.79,f)+.04*h);
            c+=lights*step(.62-.16*H,on)*step(cell.y,.44)*step(cell.x,.51)*(.49+.83*on+1.1*HH);
            c+=lights*(.75+SN)*bell(roof*770.)+lights*bell(120.*(f-.78))*(.15+.42*M);
        }
        c+=vec3(1.,.065,.09)*(1.+SN*3.)*step(.5,rnd)*bell(length(vec2((f-.44)*.057,roof+.001))*420.);
    }
    return c*mix(1.,.08+wave.y*wave.y*1.59,water)+vec3(.2,.49,.99)*bell(440.*(p.y+.155))*(.3+.84*K);
}
