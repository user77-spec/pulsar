vec3 nova(vec2 p){
    float r=length(p)+.0001,a=atan(p.y,p.x);
    vec2 v=p/r;
    vec3 red=vec3(1.,.062,.026),gold=vec3(1.,.64,.15);
    vec3 f=texture(noiseTex,v*.32+vec2(.012*T,-.021*D)).rgb;
    vec3 ash=texture(noiseTex,v*.67+vec2(.12*log(r)-.048*D,.06*r)).rgb;
    float radial=spec(abs(a)/PI);
    float R=.225+.13*f.x+.062*ash.g+.021*B+.023*radial;
    float d=r-R;
    float jets=bell((ash.r-.54)*12.)*bell((f.g-.5)*8.);
    vec3 c=sky(p)*.75+vec3(.065,.006,.094);
    c+=red*(.39+jets*2.3+f.g)*bell(14.*d);
    c+=gold*(.18+f.g+SN+ash.b)*bell((d+.012*M)*102.);
    c+=mix(red,gold,ash.b)*jets*bell(d*5.)*(1.1+1.9*HH+H);
    c+=vec3(.36,.51,1.)*(.22+K+2.*jets)*bell(r*7.);
    c+=gold*bell((r-.082-.47*FRONT)*64.)*(.54+ash.g)*SN;
    c+=vec3(1.,.63,.32)*(4.+2.*K)*bell(r*54.);
    c+=gold*(.57+SN)*bell(402.*p.y)*bell(4.*p.x);
    c+=star(p*(1.+.037*H)-.035*v*D)*gold*(.72+HH)*bell(d*4.);
    return c;
}
