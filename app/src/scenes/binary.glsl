vec3 binary(vec2 p){
    vec2 u=rot(.26*T+.12*D)*p;
    float R=.238+.035*sin(T*.87)+.015*M;
    float r=length(p);
    vec3 c=sky(p*.88)+vec3(.055,.014,.125)*bell(3.*r);
    c+=vec3(.45,.17,.97)*bell((r-R)*159.)*(.2+.49*HH);
    for(int j=0;j<2;j++){
        float k=float(j),s=1.-k*2.;
        vec2 q=u*s-vec2(R,0.);
        float d=length(q);
        vec3 base=mix(vec3(.024,.55,1.),vec3(1.,.135,.015),k);
        vec3 bright=mix(vec3(.47,.98,1.),vec3(1.,.7,.17),k);
        vec3 f=texture(noiseTex,q*1.78+vec2(.034*D,.04*T)).rgb;
        float rad=.10+.014*k+.013*B+.012*K;
        c+=base*(.4+f.y+SN*.49)*bell((d-rad)*13.);
        c+=bright*(.76+f.b+H*.4)*bell((d-rad-.016*f.x)*123.);
        c+=(base*2.+bright*(.27+f.r*f.y*4.))*disc(d,rad);
        vec2 v=rot(-3.3*(r-R))*u*s;
        float arc=length(v-vec2(R,.0));
        c+=base*(.5+f.g+.76*M)*bell((r-R+.029*sin(12.*v.x-D*3.+4.*k))*49.)*bell(arc*4.5);
        c+=bright*bell(q.y*425.)*bell(8.*q.x)*(.58+H+SN);
    }
    return c;
}
