/* Pelagem em WebGL: mechas desenhadas fio a fio, que se alinham quando "escovadas".
   Sem imagem para baixar; só redesenha quando algo muda. */
(function(){
  var VS=[
  'attribute vec2 a_t;attribute vec4 a_r;attribute vec4 a_s;',
  'uniform vec2 u_px;uniform sampler2D u_f;uniform float u_len,u_w,u_curl,u_mess,u_cell,u_time;',
  'varying float v_t,v_k,v_m,v_h,v_e;',
  'float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}',
  'vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}',
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
  'vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}',
  'void main(){',
  ' float t=a_t.x;vec2 root=a_r.xy;',
  ' vec2 g=root/u_cell;g+=vec2(vn(g*.7),vn(g*.7+9.))*1.2;vec2 id=floor(g);vec2 r=h2(id);',
  ' vec2 cc=root+(id+.5+(r-.5)*.6-g)*u_cell;',
  ' vec4 f=texture2D(u_f,clamp(cc/u_px,.01,.99));float comb=f.b;vec2 d=normalize(f.rg*2.-1.+.0001);',
  ' float mess=mix(1.,.16,comb)*u_mess;',
  ' float swirl=(vn(cc/(u_cell*5.))-.5)*4.2+(r.x-.5)*2.4;',
  ' vec2 dc=rot(d,swirl*mess);',
  ' vec2 ds=rot(dc,(a_s.x-.5)*mix(.9,.34,comb));',
  ' float L=u_len*(.65+.5*a_s.y)*mix(.86,1.08,comb)*(.85+.35*r.y);',
  ' vec2 p=root+ds*L*t;',
  ' vec2 tip=cc+dc*u_len*(1.0+.2*r.x);',
  ' vec2 pc=mix(root,tip+(root-cc)*.16,t);',
  ' p=mix(p,pc,smoothstep(.0,1.,t)*mix(.72,.5,comb)*step(a_s.w,.9));',
  ' vec2 n=vec2(-dc.y,dc.x);float cu=u_curl*mix(1.,.45,comb);',
  ' p+=n*sin(t*(4.2+r.y*2.)+r.x*6.28+a_s.z*.7)*u_len*.11*cu*t;',
  ' vec2 tg=normalize(dc+n*cos(t*(4.2+r.y*2.)+r.x*6.28)*.55*cu);',
  ' float w=u_w*(.6+.8*a_s.z)*(1.-.88*t*t);',
  ' p+=vec2(-tg.y,tg.x)*a_t.y*w;',
  ' vec2 c=p/u_px*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);',
  ' v_t=t;v_e=a_t.y;v_h=a_s.w;',
  ' v_m=vn(cc/(u_cell*3.4)+4.)*.6+r.y*.4;',
  ' float across=dot(root-cc,n)/u_cell;',
  ' float lift=.62-t*.95+across*.5+(r.x-.5)*.35;',
  ' v_k=pow(max(0.,1.-lift*lift*3.2),5.)*(.55+.45*max(0.,dot(tg,normalize(vec2(-.35,1.)))));',
  '}'].join('\n');
  var FS=[
  'precision mediump float;varying float v_t,v_k,v_m,v_h,v_e;uniform vec3 u_a,u_b,u_c,u_s;uniform float u_spec;',
  'void main(){vec3 c=mix(u_a,u_b,smoothstep(.0,.5,v_t));c=mix(c,u_c,smoothstep(.35,1.,v_t)*(.35+.65*v_m));',
  'c*=.72+.42*v_h*.8+.16*v_m;c+=u_s*v_k*u_spec*(.45+.8*v_h);',
  'gl_FragColor=vec4(c,smoothstep(0.,.12,v_t)*(1.-smoothstep(.55,1.,abs(v_e))*.55)*(1.-smoothstep(.9,1.,v_t)*.6));}'].join('\n');
  var SEG=8,N=56;
  function hex(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255})}
  function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  var COATS={
    caramelo:{a:'#3A1A0A',b:'#A8602A',c:'#EDBE88',s:'#FFE9C8',spec:.42,curl:1,len:1,w:1,fundo:'#2A1206'},
    branco:{a:'#6E6A66',b:'#D3CEC7',c:'#FBF9F5',s:'#FFFFFF',spec:.2,curl:2.3,len:.8,w:1,fundo:'#5C5854'},
    preto:{a:'#03060A',b:'#0C1620',c:'#1D2E3D',s:'#8FB4CE',spec:.34,curl:.5,len:.95,w:.9,fundo:'#04070B'},
    cinza:{a:'#23282E',b:'#6C7884',c:'#C2CBD3',s:'#F2F7FB',spec:.3,curl:.3,len:.62,w:.85,fundo:'#1B2025'}
  };
  function Fur(canvas,o){
    var gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:!!o.keep,powerPreference:'low-power'});
    if(!gl||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1)return null;
    function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x}
    var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'precision highp float;\n'+VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
    var U=function(n){return gl.getUniformLocation(P,n)},vb=gl.createBuffer(),ib=gl.createBuffer(),tx=gl.createTexture();
    var F=new Uint8Array(N*N*4),D=new Float32Array(N*N*3),me={},W=0,H=0,count=0;
    gl.bindTexture(gl.TEXTURE_2D,tx);
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1])});
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);
    me.reset=function(comb,ang){for(var i=0;i<N*N;i++){D[i*3]=Math.cos(ang);D[i*3+1]=Math.sin(ang);D[i*3+2]=comb}};
    me.reset(o.comb||0,o.ang==null?1.35:o.ang);
    me.size=function(w,h,dpr,scale){
      W=w;H=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);me.scale=scale||1;
      var gap=o.gap*me.scale,pad=o.len*me.scale,cols=Math.ceil((w+2*pad)/gap),rows=Math.ceil((h+2*pad)/gap);
      var V=SEG*2,n=Math.min(cols*rows,o.max||30000),R=rnd(o.seed||7);
      var q=Math.sqrt(cols*rows/n);if(q>1){cols=Math.floor(cols/q);rows=Math.floor(rows/q);n=cols*rows}
      var A=new Float32Array(n*V*10),IX=new (gl.getExtension('OES_element_index_uint')?Uint32Array:Uint16Array)(n*(SEG-1)*6),k=0,m=0,z=0;
      for(var r=rows-1;r>=0;r--)for(var c=0;c<cols;c++){
        /* linhas de baixo primeiro: as de cima cobrem, como telhas */
        var cc=(c*7919)%cols,x=(cc+R())/cols*(w+2*pad)-pad,y=(r+R()*2.2-.6)/rows*(h+2*pad)-pad,s=[R(),R(),R(),R()];
        for(var j=0;j<SEG;j++)for(var e=-1;e<2;e+=2){A[k++]=j/(SEG-1);A[k++]=e;A[k++]=x;A[k++]=y;A[k++]=0;A[k++]=0;A[k++]=s[0];A[k++]=s[1];A[k++]=s[2];A[k++]=s[3]}
        for(j=0;j<SEG-1;j++){var b=z+j*2;IX[m++]=b;IX[m++]=b+1;IX[m++]=b+2;IX[m++]=b+1;IX[m++]=b+3;IX[m++]=b+2}
        z+=V;
      }
      count=m;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IX,gl.STATIC_DRAW);
      me.type=IX.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;
      [['a_t',2,0],['a_r',4,8],['a_s',4,24]].forEach(function(q){var l=gl.getAttribLocation(P,q[0]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,q[1],gl.FLOAT,false,40,q[2])});
    };
    me.coat=function(n){me.c=COATS[n]};me.coat(o.coat||'caramelo');
    /* passa o pente em (x,y), na direção (dx,dy), com raio r */
    me.comb=function(x,y,dx,dy,r,f){
      var l=Math.hypot(dx,dy);if(l<.01)return;dx/=l;dy/=l;
      /* contra o pelo, a mecha alinha mas continua caindo (as raízes nunca aparecem) */
      if(dy<0){dx=-dx;dy=-dy}if(dy<.3){dy=.3;dx=dx<0?-.954:.954}
      for(var j=0;j<N;j++)for(var i=0;i<N;i++){
        var q=Math.hypot((i+.5)/N*W-x,(j+.5)/N*H-y)/r;if(q>1)continue;
        var k=(1-q*q)*f,p=(j*N+i)*3;D[p]+=(dx-D[p])*k;D[p+1]+=(dy-D[p+1])*k;D[p+2]+=(1-D[p+2])*k;
      }};
    me.draw=function(){
      for(var i=0;i<N*N;i++){F[i*4]=(D[i*3]*.5+.5)*255;F[i*4+1]=(D[i*3+1]*.5+.5)*255;F[i*4+2]=D[i*3+2]*255;F[i*4+3]=255}
      var c=me.c,b=hex(c.fundo),s=me.scale;gl.viewport(0,0,canvas.width,canvas.height);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,F);
      gl.clearColor(b[0],b[1],b[2],1);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U('u_px'),W,H);gl.uniform1f(U('u_len'),o.len*c.len*s);gl.uniform1f(U('u_w'),o.w*c.w*s);gl.uniform1f(U('u_curl'),c.curl);
      gl.uniform1f(U('u_mess'),o.mess==null?1:o.mess);gl.uniform1f(U('u_cell'),o.cell*s);
      gl.uniform3fv(U('u_a'),hex(c.a));gl.uniform3fv(U('u_b'),hex(c.b));gl.uniform3fv(U('u_c'),hex(c.c));gl.uniform3fv(U('u_s'),hex(c.s));gl.uniform1f(U('u_spec'),c.spec);
      gl.drawElements(gl.TRIANGLES,count,me.type,0);
    };
    return me;
  }
  window.Pelagem=Fur;
})();
