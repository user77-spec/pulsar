vec3 laser(vec2 p){
    vec3 fog=texture(noiseTex,p*.54+vec2(.029*T,.051*T)).rgb;
    vec3 c=vec3(.09,.014,.25)*fog.x+sky(p)*.45;
    for(int j=0;j<3;j++){
        float k=float(j)-1.;
        vec2 u=p-vec2(.59*k,-.32+.055*abs(k));
        float dist=length(u);
        float a=atan(u.x,max(.0001,u.y))+.64*k+.22*sin(T*.89+k*2.)+.12*sin(1.4*D+k);
        float f=a*(5.8+2.2*M+.68*K);
        float id=floor(f+.5);
        float v=spec(fract((id+3.)/7.+float(j)*.329));
        float edge=(f-id)*(.65+dist);
        vec3 col=mix(vec3(.31,.042,1.),vec3(.01,1.,.89),step(0.,k));
        if(k>.5)col=vec3(1.,.045,.35);
        c+=col*step(abs(id),3.)*smoothstep(0.,.035,u.y)*
          ((.91+v*1.34+.8*HH)*bell(edge*44.)+(.21+SN*.37)*bell(edge*8.))*(.18+fog.y*1.54)*(.56+.36/(dist+.15));
        c+=(.33+col)*(1.3+2.2*K)*bell(dist*51.);
    }
    c+=vec3(.49,.16,.98)*bell(185.*(p.y+.332))*(.4+H+SN);
    return c;
}
