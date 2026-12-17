// Top-10 word frequency: 5-bit packed keys built during one byte scan, SoA open-addressing table, partial top-10.
const fs=require('fs'),I=Math.imul;
function S(p,n,C){const b=new Uint8Array(p.buffer,p.byteOffset,n+8);
let cap=C||1024;while(!C&&cap<n/8&&cap<131072)cap<<=1;
const mask=cap-1,K=new Int32Array(cap),W=new Int32Array(cap),Q=new Int32Array(cap),d=new Int32Array(cap);const sc=new Int32Array(18278),sl=[];let nd=0,i=0;
while(i<n){let c=b[i];if(c<97){i++;continue}const s=i;let k=0;
do{k=(k<<5)|(c&31);i++;c=b[i]}while(c>=97);const l=i-s;
if(l<=3){const a=b[s]-97;let q;
if(l==1)q=a;else if(l==2)q=26+a*26+b[s+1]-97;
else q=702+(a*26+b[s+1]-97)*26+b[s+2]-97;
if(!sc[q])sl.push(q);sc[q]++;continue}
let w1=0;
if(l>6){k=0;for(let q=0;q<6;q++)k=(k<<5)|(b[s+q]&31);
if(l<=12){for(let q=6;q<l;q++)w1=(w1<<5)|(b[s+q]&31)}else w1=s}
let x=l>12?k:k^w1;
if(l>12){const m=s+(l>>1);x^=I(b[m]<<24|b[m+1]<<16|b[m+2]<<8|b[m+3],668265263)^b[i-1]}
x=I(x,73244475);let j=(x^(x>>>16))&mask;
for(;;){const kk=K[j];
if(!kk){K[j]=k;W[j]=w1;Q[j]=l<<18|1;d[nd++]=j;
if(nd*10>cap*9)return S(p,n,cap<<2);break}
if(kk==k&&(Q[j]>>>18)==l){
if(l<=12){if(W[j]==w1){Q[j]++;break}}
else{const f=W[j];let eq=1;
for(let q=6;q<l;q++)if(b[f+q]!=b[s+q]){eq=0;break}
if(eq){Q[j]++;break}}}
j=(j+1)&mask}}
for(let t=0;t<sl.length;t++){const q=sl[t];let l,k;
if(q<26){l=1;k=q+1}
else if(q<702){l=2;const v=q-26;k=((v/26|0)+1)<<5|(v%26+1)}
else{l=3;const v=q-702;k=(((v/676|0)+1)<<5|(((v/26|0)%26)+1))<<5|(v%26+1)}
let x=I(k,73244475),j=(x^(x>>>16))&mask;
while(K[j])j=(j+1)&mask;
K[j]=k;Q[j]=l<<18|sc[q];d[nd++]=j}
const A=[],Cc=[],NK=[],NW=[];let m=0;
for(let t=0;t<nd;t++){const j=d[t],lc=Q[j],l=lc>>>18,c=lc&262143;
if(m==10&&c<Cc[9])continue;
const k=K[j],a=l<6?l:6,nk=(k<<(5*(6-a)))>>>0;
let nw=0;if(l>6&&l<=12)nw=(W[j]<<(5*(12-l)))>>>0;
if(m==10&&c==Cc[9]){if(nk>NK[9])continue;
if(nk==NK[9]&&l<=12&&nw>=NW[9])continue}
let w;
if(l>12)w=p.toString('latin1',W[j],W[j]+l);
else{w='';const w1=W[j];
for(let q=0;q<a;q++)w+=String.fromCharCode((k>>>(5*(a-1-q))&31)+96);
for(let q=6;q<l;q++)w+=String.fromCharCode((w1>>>(5*(l-1-q))&31)+96)}
if(m==10&&c==Cc[9]&&w>A[9])continue;
let j2=m<10?m:9;
while(j2>0&&(Cc[j2-1]<c||(Cc[j2-1]==c&&(NK[j2-1]>nk||(NK[j2-1]==nk&&(NW[j2-1]>nw||(NW[j2-1]==nw&&A[j2-1]>w))))))){
A[j2]=A[j2-1];Cc[j2]=Cc[j2-1];NK[j2]=NK[j2-1];NW[j2]=NW[j2-1];j2--}
A[j2]=w;Cc[j2]=c;NK[j2]=nk;NW[j2]=nw;if(m<10)m++}
let o='';for(let j=0;j<m;j++)o+=A[j]+' '+Cc[j]+'\n';return o}
const D=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const nm=fs.readdirSync(D)[0];
const fd=fs.openSync(D+'/'+nm,'r'),n=fs.fstatSync(fd).size,buf=Buffer.allocUnsafe(n+8);
let g=0;while(g<n)g+=fs.readSync(fd,buf,g,n-g,g);
buf.fill(0,n);fs.writeFileSync(O+'/'+nm.slice(0,-3)+'.out',S(buf,n));process.exit(0);
