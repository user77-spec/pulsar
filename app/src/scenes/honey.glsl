vec3 honey(vec2 p){
    vec2 q=rot(.12*sin(.31*T))*p*(6.6+.46*sin(.27*T))+.4*vec2(sin(.36*D),cos(.24*D));
    vec2 spacing=vec2(1.,1.73205),h=spacing*.5;
    vec2 a=mod(q+h,spacing)-h,b=mod(q,spacing)-h;
    vec2 cell=dot(a,a)<dot(b,b)?a:b;
    vec2 id=q-cell;
    float seed=hash12(id+.27);
    vec2 f=abs(cell);
    float edge=.5-max(f.x,dot(f,vec2(.5,.866025)));
    float r=length(id);
    float pulse=.5+.5*sin(1.7*r-1.78*D+seed*2.);
    float s=spec(seed);
    float hit=bell((r-6.*FRONT)*1.8)*SN;
    vec3 col=mix(vec3(.96,.139,.008),vec3(1.,.69,.058),pulse);
    col=mix(col,vec3(.04,.73,1.),smoothstep(.73,.94,seed));
    float rim1=bell((edge-.024-.019*s)*110.);
    vec3 c=col*(.026+.31*sq(pulse)*(.21+s)+(.42+.65*pulse+.7*HH*seed+hit)*rim1);
    c+=col*bell(edge*13.)*(.19+.13*B+.46*hit);
    c+=vec3(1.,.79,.61)*bell((edge-.115-.062*M)*119.)*(s*.67+hit+.2*pulse);
    c+=col*bell(length(cell)*7.)*(.31+1.56*pulse)*s;
    return c+sky(p)*.19;
}
