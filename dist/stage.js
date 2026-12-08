var $e=Uint8Array.fromBase64||(()=>{for(var i=new Uint8Array(128),t=0;t<64;t++)i[t<26?t+65:t<52?t+71:t<62?t-4:t*4-205]=t;return e=>{for(var n=e.length,s=new Uint8Array((n-(e[n-1]=="=")-(e[n-2]=="="))*3/4|0),r=0,a=0;r<n;){var o=i[e.charCodeAt(r++)],l=i[e.charCodeAt(r++)],c=i[e.charCodeAt(r++)],h=i[e.charCodeAt(r++)];s[a++]=o<<2|l>>4,s[a++]=l<<4|c>>2,s[a++]=c<<6|h}return s}})();var Yl=0,ja=1,ql=2;var cl=1,Oa=2,yn=3,Vn=0,Fe=1,Ke=2,Hn=0,Ai=1,Tn=2,tc=3,ec=4,$l=5,jn=100,Zl=101,Kl=102,Ql=103,jl=104,th=200,eh=201,nh=202,ih=203,fo=204,po=205,sh=206,rh=207,oh=208,ah=209,ch=210,lh=211,hh=212,uh=213,dh=214,mo=0,go=1,_o=2,Ui=3,xo=4,vo=5,yo=6,Mo=7,ll=0,fh=1,ph=2,kn=0,mh=1,gh=2,_h=3,Ba=4,xh=5,vh=6,yh=7;var hl=300,Li=301,Di=302,So=303,bo=304,wr=306,Eo=1e3,ni=1001,To=1002,on=1003,Mh=1004;var Ms=1005;var un=1006,Lr=1007;var ii=1008;var wn=1009,ul=1010,dl=1011,os=1012,za=1013,si=1014,Sn=1015,vs=1016,Ha=1017,ka=1018,Ni=1020,fl=35902,pl=1021,ml=1022,rn=1023,gl=1024,_l=1025,Ci=1026,Fi=1027,xl=1028,Va=1029,vl=1030,Ga=1031;var Wa=1033,qs=33776,$s=33777,Zs=33778,Ks=33779,wo=35840,Ro=35841,Ao=35842,Co=35843,Io=36196,Po=37492,Uo=37496,Lo=37808,Do=37809,No=37810,Fo=37811,Oo=37812,Bo=37813,zo=37814,Ho=37815,ko=37816,Vo=37817,Go=37818,Wo=37819,Jo=37820,Xo=37821,Qs=36492,Yo=36494,qo=36495,yl=36283,$o=36284,Zo=36285,Ko=36286;var js=2300,Qo=2301,Dr=2302,nc=2400,ic=2401,sc=2402;var Sh=3200,bh=3201;var Ml=0,Eh=1,Bn="",xe="srgb",Gi="srgb-linear",Rr="linear",oe="srgb";var ui=7680;var rc=519,Th=512,wh=513,Rh=514,Sl=515,Ah=516,Ch=517,Ih=518,Ph=519,oc=35044;var ac="300 es",bn=2e3,tr=2001,Gn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Re=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],cc=1234567,ts=Math.PI/180,as=180/Math.PI;function li(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Re[i&255]+Re[i>>8&255]+Re[i>>16&255]+Re[i>>24&255]+"-"+Re[t&255]+Re[t>>8&255]+"-"+Re[t>>16&15|64]+Re[t>>24&255]+"-"+Re[e&63|128]+Re[e>>8&255]+"-"+Re[e>>16&255]+Re[e>>24&255]+Re[n&255]+Re[n>>8&255]+Re[n>>16&255]+Re[n>>24&255]).toLowerCase()}function Ee(i,t,e){return Math.max(t,Math.min(e,i))}function Ja(i,t){return(i%t+t)%t}function Uh(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Lh(i,t,e){return i!==t?(e-i)/(t-i):0}function es(i,t,e){return(1-e)*i+e*t}function Dh(i,t,e,n){return es(i,t,1-Math.exp(-e*n))}function Nh(i,t=1){return t-Math.abs(Ja(i,t*2)-t)}function Fh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Oh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Bh(i,t){return i+Math.floor(Math.random()*(t-i+1))}function zh(i,t){return i+Math.random()*(t-i)}function Hh(i){return i*(.5-Math.random())}function kh(i){i!==void 0&&(cc=i);let t=cc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Vh(i){return i*ts}function Gh(i){return i*as}function Wh(i){return(i&i-1)===0&&i!==0}function Jh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Xh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Yh(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),p=r((n-t)/2),g=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*p,o*c);break;case"YXY":i.set(l*p,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ti(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ue(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var He={DEG2RAD:ts,RAD2DEG:as,generateUUID:li,clamp:Ee,euclideanModulo:Ja,mapLinear:Uh,inverseLerp:Lh,lerp:es,damp:Dh,pingpong:Nh,smoothstep:Fh,smootherstep:Oh,randInt:Bh,randFloat:zh,randFloatSpread:Hh,seededRandom:kh,degToRad:Vh,radToDeg:Gh,isPowerOfTwo:Wh,ceilPowerOfTwo:Jh,floorPowerOfTwo:Xh,setQuaternionFromProperEuler:Yh,normalize:Ue,denormalize:Ti},pt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],p=n[5],g=n[8],v=s[0],m=s[3],f=s[6],b=s[1],x=s[4],_=s[7],L=s[2],A=s[5],R=s[8];return r[0]=a*v+o*b+l*L,r[3]=a*m+o*x+l*A,r[6]=a*f+o*_+l*R,r[1]=c*v+h*b+u*L,r[4]=c*m+h*x+u*A,r[7]=c*f+h*_+u*R,r[2]=d*v+p*b+g*L,r[5]=d*m+p*x+g*A,r[8]=d*f+p*_+g*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,g=e*u+n*d+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return t[0]=u*v,t[1]=(s*c-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=d*v,t[4]=(h*e-s*l)*v,t[5]=(s*r-o*e)*v,t[6]=p*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Nr.makeScale(t,e)),this}rotate(t){return this.premultiply(Nr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Nr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Nr=new Wt;function bl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function er(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function qh(){let i=er("canvas");return i.style.display="block",i}var lc={};function Qi(i){i in lc||(lc[i]=!0,console.warn(i))}function $h(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Zh(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Kh(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var jt={enabled:!0,workingColorSpace:Gi,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===oe&&(i.r=En(i.r),i.g=En(i.g),i.b=En(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===oe&&(i.r=Ii(i.r),i.g=Ii(i.g),i.b=Ii(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Bn?Rr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function En(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ii(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var hc=[.64,.33,.3,.6,.15,.06],uc=[.2126,.7152,.0722],dc=[.3127,.329],fc=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),pc=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);jt.define({[Gi]:{primaries:hc,whitePoint:dc,transfer:Rr,toXYZ:fc,fromXYZ:pc,luminanceCoefficients:uc,workingColorSpaceConfig:{unpackColorSpace:xe},outputColorSpaceConfig:{drawingBufferColorSpace:xe}},[xe]:{primaries:hc,whitePoint:dc,transfer:oe,toXYZ:fc,fromXYZ:pc,luminanceCoefficients:uc,outputColorSpaceConfig:{drawingBufferColorSpace:xe}}});var di,jo=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{di===void 0&&(di=er("canvas")),di.width=t.width,di.height=t.height;let n=di.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=di}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=er("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=En(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(En(e[n]/255)*255):e[n]=En(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Qh=0,nr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=li(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Fr(s[a].image)):r.push(Fr(s[a]))}else r=Fr(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Fr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var jh=0,We=class i extends Gn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ni,s=ni,r=un,a=ii,o=rn,l=wn,c=i.DEFAULT_ANISOTROPY,h=Bn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=li(),this.name="",this.source=new nr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Eo:t.x=t.x-Math.floor(t.x);break;case ni:t.x=t.x<0?0:1;break;case To:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Eo:t.y=t.y-Math.floor(t.y);break;case ni:t.y=t.y<0?0:1;break;case To:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};We.DEFAULT_IMAGE=null;We.DEFAULT_MAPPING=hl;We.DEFAULT_ANISOTROPY=1;var ae=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],g=l[9],v=l[2],m=l[6],f=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,_=(p+1)/2,L=(f+1)/2,A=(h+d)/4,R=(u+v)/4,U=(g+m)/4;return x>_&&x>L?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=A/n,r=R/n):_>L?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=A/s,r=U/s):L<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),n=R/r,s=U/r),this.set(n,s,r,e),this}let b=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(m-g)/b,this.y=(u-v)/b,this.z=(d-h)/b,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ta=class extends Gn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new We(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new nr(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rn=class extends ta{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ir=class extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ea=class extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=on,this.minFilter=on,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Je=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],p=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=p,t[e+2]=g,t[e+3]=v;return}if(u!==v||l!==d||c!==p||h!==g){let m=1-o,f=l*d+c*p+h*g+u*v,b=f>=0?1:-1,x=1-f*f;if(x>Number.EPSILON){let L=Math.sqrt(x),A=Math.atan2(L,f*b);m=Math.sin(m*A)/L,o=Math.sin(o*A)/L}let _=o*b;if(l=l*m+d*_,c=c*m+p*_,h=h*m+g*_,u=u*m+v*_,m===1-o){let L=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=L,c*=L,h*=L,u*=L}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],p=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*p-c*d,t[e+1]=l*g+h*d+c*u-o*p,t[e+2]=c*g+h*p+o*d-l*u,t[e+3]=h*g-o*u-l*d-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"YXZ":this._x=d*h*u+c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"ZXY":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u-d*p*g;break;case"ZYX":this._x=d*h*u-c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u+d*p*g;break;case"YZX":this._x=d*h*u+c*p*g,this._y=c*p*u+d*h*g,this._z=c*h*g-d*p*u,this._w=c*h*u-d*p*g;break;case"XZY":this._x=d*h*u-c*p*g,this._y=c*p*u-d*h*g,this._z=c*h*g+d*p*u,this._w=c*h*u+d*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>u){let p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ee(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(mc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(mc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Or.copy(this).projectOnVector(t),this.sub(Or)}reflect(t){return this.sub(Or.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Or=new C,mc=new Je,ri=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(en.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(en.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=en.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(t.matrixWorld),this.expandByPoint(en);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ss.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ss.copy(n.boundingBox)),Ss.applyMatrix4(t.matrixWorld),this.union(Ss)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,en),en.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Yi),bs.subVectors(this.max,Yi),fi.subVectors(t.a,Yi),pi.subVectors(t.b,Yi),mi.subVectors(t.c,Yi),Un.subVectors(pi,fi),Ln.subVectors(mi,pi),Xn.subVectors(fi,mi);let e=[0,-Un.z,Un.y,0,-Ln.z,Ln.y,0,-Xn.z,Xn.y,Un.z,0,-Un.x,Ln.z,0,-Ln.x,Xn.z,0,-Xn.x,-Un.y,Un.x,0,-Ln.y,Ln.x,0,-Xn.y,Xn.x,0];return!Br(e,fi,pi,mi,bs)||(e=[1,0,0,0,1,0,0,0,1],!Br(e,fi,pi,mi,bs))?!1:(Es.crossVectors(Un,Ln),e=[Es.x,Es.y,Es.z],Br(e,fi,pi,mi,bs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,en).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(en).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(mn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),mn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),mn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),mn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),mn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),mn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),mn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),mn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(mn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},mn=[new C,new C,new C,new C,new C,new C,new C,new C],en=new C,Ss=new ri,fi=new C,pi=new C,mi=new C,Un=new C,Ln=new C,Xn=new C,Yi=new C,bs=new C,Es=new C,Yn=new C;function Br(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Yn.fromArray(i,r);let o=s.x*Math.abs(Yn.x)+s.y*Math.abs(Yn.y)+s.z*Math.abs(Yn.z),l=t.dot(Yn),c=e.dot(Yn),h=n.dot(Yn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var tu=new ri,qi=new C,zr=new C,Oi=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):tu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;qi.subVectors(t,this.center);let e=qi.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(qi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(zr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(qi.copy(t.center).add(zr)),this.expandByPoint(qi.copy(t.center).sub(zr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},gn=new C,Hr=new C,Ts=new C,Dn=new C,kr=new C,ws=new C,Vr=new C,sr=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(gn.copy(this.origin).addScaledVector(this.direction,e),gn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Hr.copy(t).add(e).multiplyScalar(.5),Ts.copy(e).sub(t).normalize(),Dn.copy(this.origin).sub(Hr);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Ts),o=Dn.dot(this.direction),l=-Dn.dot(Ts),c=Dn.lengthSq(),h=Math.abs(1-a*a),u,d,p,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){let v=1/h;u*=v,d*=v,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Hr).addScaledVector(Ts,d),p}intersectSphere(t,e){gn.subVectors(t.center,this.origin);let n=gn.dot(this.direction),s=gn.dot(gn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,gn)!==null}intersectTriangle(t,e,n,s,r){kr.subVectors(e,t),ws.subVectors(n,t),Vr.crossVectors(kr,ws);let a=this.direction.dot(Vr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Dn.subVectors(this.origin,t);let l=o*this.direction.dot(ws.crossVectors(Dn,ws));if(l<0)return null;let c=o*this.direction.dot(kr.cross(Dn));if(c<0||l+c>a)return null;let h=-o*Dn.dot(Vr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ce=class i{constructor(t,e,n,s,r,a,o,l,c,h,u,d,p,g,v,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,p,g,v,m)}set(t,e,n,s,r,a,o,l,c,h,u,d,p,g,v,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=g,f[11]=v,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/gi.setFromMatrixColumn(t,0).length(),r=1/gi.setFromMatrixColumn(t,1).length(),a=1/gi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,p=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+g*c,e[5]=d-v*c,e[9]=-o*l,e[2]=v-d*c,e[6]=g+p*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,p=l*u,g=c*h,v=c*u;e[0]=d+v*o,e[4]=g*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-g,e[6]=v+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,p=l*u,g=c*h,v=c*u;e[0]=d-v*o,e[4]=-a*u,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*h,e[9]=v-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,p=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=g*c-p,e[8]=d*c+v,e[1]=l*u,e[5]=v*c+d,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=v-d*u,e[8]=g*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+g,e[10]=d-v*u}else if(t.order==="XZY"){let d=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+v,e[5]=a*h,e[9]=p*u-g,e[2]=g*u-p,e[6]=o*h,e[10]=v*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(eu,t,nu)}lookAt(t,e,n){let s=this.elements;return Ve.subVectors(t,e),Ve.lengthSq()===0&&(Ve.z=1),Ve.normalize(),Nn.crossVectors(n,Ve),Nn.lengthSq()===0&&(Math.abs(n.z)===1?Ve.x+=1e-4:Ve.z+=1e-4,Ve.normalize(),Nn.crossVectors(n,Ve)),Nn.normalize(),Rs.crossVectors(Ve,Nn),s[0]=Nn.x,s[4]=Rs.x,s[8]=Ve.x,s[1]=Nn.y,s[5]=Rs.y,s[9]=Ve.y,s[2]=Nn.z,s[6]=Rs.z,s[10]=Ve.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],p=n[13],g=n[2],v=n[6],m=n[10],f=n[14],b=n[3],x=n[7],_=n[11],L=n[15],A=s[0],R=s[4],U=s[8],E=s[12],M=s[1],I=s[5],X=s[9],z=s[13],V=s[2],H=s[6],G=s[10],et=s[14],k=s[3],nt=s[7],at=s[11],dt=s[15];return r[0]=a*A+o*M+l*V+c*k,r[4]=a*R+o*I+l*H+c*nt,r[8]=a*U+o*X+l*G+c*at,r[12]=a*E+o*z+l*et+c*dt,r[1]=h*A+u*M+d*V+p*k,r[5]=h*R+u*I+d*H+p*nt,r[9]=h*U+u*X+d*G+p*at,r[13]=h*E+u*z+d*et+p*dt,r[2]=g*A+v*M+m*V+f*k,r[6]=g*R+v*I+m*H+f*nt,r[10]=g*U+v*X+m*G+f*at,r[14]=g*E+v*z+m*et+f*dt,r[3]=b*A+x*M+_*V+L*k,r[7]=b*R+x*I+_*H+L*nt,r[11]=b*U+x*X+_*G+L*at,r[15]=b*E+x*z+_*et+L*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],p=t[14],g=t[3],v=t[7],m=t[11],f=t[15];return g*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*p-n*l*p)+v*(+e*l*p-e*c*d+r*a*d-s*a*p+s*c*h-r*l*h)+m*(+e*c*u-e*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+f*(-s*o*h-e*l*u+e*o*d+s*a*u-n*a*d+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],p=t[11],g=t[12],v=t[13],m=t[14],f=t[15],b=u*m*c-v*d*c+v*l*p-o*m*p-u*l*f+o*d*f,x=g*d*c-h*m*c-g*l*p+a*m*p+h*l*f-a*d*f,_=h*v*c-g*u*c+g*o*p-a*v*p-h*o*f+a*u*f,L=g*u*l-h*v*l-g*o*d+a*v*d+h*o*m-a*u*m,A=e*b+n*x+s*_+r*L;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/A;return t[0]=b*R,t[1]=(v*d*r-u*m*r-v*s*p+n*m*p+u*s*f-n*d*f)*R,t[2]=(o*m*r-v*l*r+v*s*c-n*m*c-o*s*f+n*l*f)*R,t[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*p-n*l*p)*R,t[4]=x*R,t[5]=(h*m*r-g*d*r+g*s*p-e*m*p-h*s*f+e*d*f)*R,t[6]=(g*l*r-a*m*r-g*s*c+e*m*c+a*s*f-e*l*f)*R,t[7]=(a*d*r-h*l*r+h*s*c-e*d*c-a*s*p+e*l*p)*R,t[8]=_*R,t[9]=(g*u*r-h*v*r-g*n*p+e*v*p+h*n*f-e*u*f)*R,t[10]=(a*v*r-g*o*r+g*n*c-e*v*c-a*n*f+e*o*f)*R,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*p-e*o*p)*R,t[12]=L*R,t[13]=(h*v*s-g*u*s+g*n*d-e*v*d-h*n*m+e*u*m)*R,t[14]=(g*o*s-a*v*s-g*n*l+e*v*l+a*n*m-e*o*m)*R,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*d+e*o*d)*R,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,g=r*u,v=a*h,m=a*u,f=o*u,b=l*c,x=l*h,_=l*u,L=n.x,A=n.y,R=n.z;return s[0]=(1-(v+f))*L,s[1]=(p+_)*L,s[2]=(g-x)*L,s[3]=0,s[4]=(p-_)*A,s[5]=(1-(d+f))*A,s[6]=(m+b)*A,s[7]=0,s[8]=(g+x)*R,s[9]=(m-b)*R,s[10]=(1-(d+v))*R,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=gi.set(s[0],s[1],s[2]).length(),a=gi.set(s[4],s[5],s[6]).length(),o=gi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],nn.copy(this);let c=1/r,h=1/a,u=1/o;return nn.elements[0]*=c,nn.elements[1]*=c,nn.elements[2]*=c,nn.elements[4]*=h,nn.elements[5]*=h,nn.elements[6]*=h,nn.elements[8]*=u,nn.elements[9]*=u,nn.elements[10]*=u,e.setFromRotationMatrix(nn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=bn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,g;if(o===bn)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===tr)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=bn){let l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),d=(e+t)*c,p=(n+s)*h,g,v;if(o===bn)g=(a+r)*u,v=-2*u;else if(o===tr)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},gi=new C,nn=new ce,eu=new C(0,0,0),nu=new C(1,1,1),Nn=new C,Rs=new C,Ve=new C,gc=new ce,_c=new Je,dn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ee(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ee(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ee(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Ee(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return gc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(gc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return _c.setFromEuler(this),this.setFromQuaternion(_c,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dn.DEFAULT_ORDER="XYZ";var rr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},iu=0,xc=new C,_i=new Je,_n=new ce,As=new C,$i=new C,su=new C,ru=new Je,vc=new C(1,0,0),yc=new C(0,1,0),Mc=new C(0,0,1),Sc={type:"added"},ou={type:"removed"},xi={type:"childadded",child:null},Gr={type:"childremoved",child:null},Ie=class i extends Gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:iu++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new dn,n=new Je,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ce},normalMatrix:{value:new Wt}}),this.matrix=new ce,this.matrixWorld=new ce,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new rr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.multiply(_i),this}rotateOnWorldAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.premultiply(_i),this}rotateX(t){return this.rotateOnAxis(vc,t)}rotateY(t){return this.rotateOnAxis(yc,t)}rotateZ(t){return this.rotateOnAxis(Mc,t)}translateOnAxis(t,e){return xc.copy(t).applyQuaternion(this.quaternion),this.position.add(xc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(vc,t)}translateY(t){return this.translateOnAxis(yc,t)}translateZ(t){return this.translateOnAxis(Mc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_n.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?As.copy(t):As.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),$i.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_n.lookAt($i,As,this.up):_n.lookAt(As,$i,this.up),this.quaternion.setFromRotationMatrix(_n),s&&(_n.extractRotation(s.matrixWorld),_i.setFromRotationMatrix(_n),this.quaternion.premultiply(_i.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Sc),xi.child=t,this.dispatchEvent(xi),xi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ou),Gr.child=t,this.dispatchEvent(Gr),Gr.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_n.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_n.multiply(t.parent.matrixWorld)),t.applyMatrix4(_n),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Sc),xi.child=t,this.dispatchEvent(xi),xi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,t,su),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,ru,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Ie.DEFAULT_UP=new C(0,1,0);Ie.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var sn=new C,xn=new C,Wr=new C,vn=new C,vi=new C,yi=new C,bc=new C,Jr=new C,Xr=new C,Yr=new C,qr=new ae,$r=new ae,Zr=new ae,ti=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),sn.subVectors(t,e),s.cross(sn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){sn.subVectors(s,e),xn.subVectors(n,e),Wr.subVectors(t,e);let a=sn.dot(sn),o=sn.dot(xn),l=sn.dot(Wr),c=xn.dot(xn),h=xn.dot(Wr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,p=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-p-g,g,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,vn)===null?!1:vn.x>=0&&vn.y>=0&&vn.x+vn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,vn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,vn.x),l.addScaledVector(a,vn.y),l.addScaledVector(o,vn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return qr.setScalar(0),$r.setScalar(0),Zr.setScalar(0),qr.fromBufferAttribute(t,e),$r.fromBufferAttribute(t,n),Zr.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(qr,r.x),a.addScaledVector($r,r.y),a.addScaledVector(Zr,r.z),a}static isFrontFacing(t,e,n,s){return sn.subVectors(n,e),xn.subVectors(t,e),sn.cross(xn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return sn.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),sn.cross(xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;vi.subVectors(s,n),yi.subVectors(r,n),Jr.subVectors(t,n);let l=vi.dot(Jr),c=yi.dot(Jr);if(l<=0&&c<=0)return e.copy(n);Xr.subVectors(t,s);let h=vi.dot(Xr),u=yi.dot(Xr);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(vi,a);Yr.subVectors(t,r);let p=vi.dot(Yr),g=yi.dot(Yr);if(g>=0&&p<=g)return e.copy(r);let v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(yi,o);let m=h*g-p*u;if(m<=0&&u-h>=0&&p-g>=0)return bc.subVectors(r,s),o=(u-h)/(u-h+(p-g)),e.copy(s).addScaledVector(bc,o);let f=1/(m+v+d);return a=v*f,o=d*f,e.copy(n).addScaledVector(vi,a).addScaledVector(yi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},El={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fn={h:0,s:0,l:0},Cs={h:0,s:0,l:0};function Kr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Bt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,jt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=jt.workingColorSpace){if(t=Ja(t,1),e=Ee(e,0,1),n=Ee(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Kr(a,r,t+1/3),this.g=Kr(a,r,t),this.b=Kr(a,r,t-1/3)}return jt.toWorkingColorSpace(this,s),this}setStyle(t,e=xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=xe){let n=El[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=En(t.r),this.g=En(t.g),this.b=En(t.b),this}copyLinearToSRGB(t){return this.r=Ii(t.r),this.g=Ii(t.g),this.b=Ii(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=xe){return jt.fromWorkingColorSpace(Ae.copy(this),t),Math.round(Ee(Ae.r*255,0,255))*65536+Math.round(Ee(Ae.g*255,0,255))*256+Math.round(Ee(Ae.b*255,0,255))}getHexString(t=xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=jt.workingColorSpace){jt.fromWorkingColorSpace(Ae.copy(this),e);let n=Ae.r,s=Ae.g,r=Ae.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=jt.workingColorSpace){return jt.fromWorkingColorSpace(Ae.copy(this),e),t.r=Ae.r,t.g=Ae.g,t.b=Ae.b,t}getStyle(t=xe){jt.fromWorkingColorSpace(Ae.copy(this),t);let e=Ae.r,n=Ae.g,s=Ae.b;return t!==xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Fn),this.setHSL(Fn.h+t,Fn.s+e,Fn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Fn),t.getHSL(Cs);let n=es(Fn.h,Cs.h,e),s=es(Fn.s,Cs.s,e),r=es(Fn.l,Cs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ae=new Bt;Bt.NAMES=El;var au=0,Wn=class extends Gn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:au++}),this.uuid=li(),this.name="",this.blending=Ai,this.side=Vn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fo,this.blendDst=po,this.blendEquation=jn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Bt(0,0,0),this.blendAlpha=0,this.depthFunc=Ui,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=rc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ai&&(n.blending=this.blending),this.side!==Vn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==fo&&(n.blendSrc=this.blendSrc),this.blendDst!==po&&(n.blendDst=this.blendDst),this.blendEquation!==jn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ui&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==rc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Xe=class extends Wn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.combine=ll,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var ye=new C,Is=new pt,De=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=oc,this.updateRanges=[],this.gpuType=Sn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Is.fromBufferAttribute(this,e),Is.applyMatrix3(t),this.setXY(e,Is.x,Is.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ti(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ue(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ti(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ti(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ti(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ti(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array),s=Ue(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ue(e,this.array),n=Ue(n,this.array),s=Ue(s,this.array),r=Ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==oc&&(t.usage=this.usage),t}};var or=class extends De{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ar=class extends De{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ve=class extends De{constructor(t,e,n){super(new Float32Array(t),e,n)}},cu=0,Ze=new ce,Qr=new Ie,Mi=new C,Ge=new ri,Zi=new ri,be=new C,Oe=class i extends Gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(bl(t)?ar:or)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ze.makeRotationFromQuaternion(t),this.applyMatrix4(Ze),this}rotateX(t){return Ze.makeRotationX(t),this.applyMatrix4(Ze),this}rotateY(t){return Ze.makeRotationY(t),this.applyMatrix4(Ze),this}rotateZ(t){return Ze.makeRotationZ(t),this.applyMatrix4(Ze),this}translate(t,e,n){return Ze.makeTranslation(t,e,n),this.applyMatrix4(Ze),this}scale(t,e,n){return Ze.makeScale(t,e,n),this.applyMatrix4(Ze),this}lookAt(t){return Qr.lookAt(t),Qr.updateMatrix(),this.applyMatrix4(Qr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mi).negate(),this.translate(Mi.x,Mi.y,Mi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ve(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ri);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ge.setFromBufferAttribute(r),this.morphTargetsRelative?(be.addVectors(this.boundingBox.min,Ge.min),this.boundingBox.expandByPoint(be),be.addVectors(this.boundingBox.max,Ge.max),this.boundingBox.expandByPoint(be)):(this.boundingBox.expandByPoint(Ge.min),this.boundingBox.expandByPoint(Ge.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(Ge.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Zi.setFromBufferAttribute(o),this.morphTargetsRelative?(be.addVectors(Ge.min,Zi.min),Ge.expandByPoint(be),be.addVectors(Ge.max,Zi.max),Ge.expandByPoint(be)):(Ge.expandByPoint(Zi.min),Ge.expandByPoint(Zi.max))}Ge.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)be.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(be));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)be.fromBufferAttribute(o,c),l&&(Mi.fromBufferAttribute(t,c),be.add(Mi)),s=Math.max(s,n.distanceToSquared(be))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new De(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let U=0;U<n.count;U++)o[U]=new C,l[U]=new C;let c=new C,h=new C,u=new C,d=new pt,p=new pt,g=new pt,v=new C,m=new C;function f(U,E,M){c.fromBufferAttribute(n,U),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,M),d.fromBufferAttribute(r,U),p.fromBufferAttribute(r,E),g.fromBufferAttribute(r,M),h.sub(c),u.sub(c),p.sub(d),g.sub(d);let I=1/(p.x*g.y-g.x*p.y);isFinite(I)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(I),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(I),o[U].add(v),o[E].add(v),o[M].add(v),l[U].add(m),l[E].add(m),l[M].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let U=0,E=b.length;U<E;++U){let M=b[U],I=M.start,X=M.count;for(let z=I,V=I+X;z<V;z+=3)f(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let x=new C,_=new C,L=new C,A=new C;function R(U){L.fromBufferAttribute(s,U),A.copy(L);let E=o[U];x.copy(E),x.sub(L.multiplyScalar(L.dot(E))).normalize(),_.crossVectors(A,E);let I=_.dot(l[U])<0?-1:1;a.setXYZW(U,x.x,x.y,x.z,I)}for(let U=0,E=b.length;U<E;++U){let M=b[U],I=M.start,X=M.count;for(let z=I,V=I+X;z<V;z+=3)R(t.getX(z+0)),R(t.getX(z+1)),R(t.getX(z+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new De(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let d=0,p=t.count;d<p;d+=3){let g=t.getX(d+0),v=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)be.fromBufferAttribute(t,e),be.normalize(),t.setXYZ(e,be.x,be.y,be.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let f=0;f<h;f++)d[g++]=c[p++]}return new De(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=t(d,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ec=new ce,qn=new sr,Ps=new Oi,Tc=new C,Us=new C,Ls=new C,Ds=new C,jr=new C,Ns=new C,wc=new C,Fs=new C,de=class extends Ie{constructor(t=new Oe,e=new Xe){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Ns.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(jr.fromBufferAttribute(u,t),a?Ns.addScaledVector(jr,h):Ns.addScaledVector(jr.sub(e),h))}e.add(Ns)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ps.copy(n.boundingSphere),Ps.applyMatrix4(r),qn.copy(t.ray).recast(t.near),!(Ps.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Ps,Tc)===null||qn.origin.distanceToSquared(Tc)>(t.far-t.near)**2))&&(Ec.copy(r).invert(),qn.copy(t.ray).applyMatrix4(Ec),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qn)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let m=d[g],f=a[m.materialIndex],b=Math.max(m.start,p.start),x=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let _=b,L=x;_<L;_+=3){let A=o.getX(_),R=o.getX(_+1),U=o.getX(_+2);s=Os(this,f,t,n,c,h,u,A,R,U),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let m=g,f=v;m<f;m+=3){let b=o.getX(m),x=o.getX(m+1),_=o.getX(m+2);s=Os(this,a,t,n,c,h,u,b,x,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){let m=d[g],f=a[m.materialIndex],b=Math.max(m.start,p.start),x=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let _=b,L=x;_<L;_+=3){let A=_,R=_+1,U=_+2;s=Os(this,f,t,n,c,h,u,A,R,U),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let m=g,f=v;m<f;m+=3){let b=m,x=m+1,_=m+2;s=Os(this,a,t,n,c,h,u,b,x,_),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function lu(i,t,e,n,s,r,a,o){let l;if(t.side===Fe?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Vn,o),l===null)return null;Fs.copy(o),Fs.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Fs);return c<e.near||c>e.far?null:{distance:c,point:Fs.clone(),object:i}}function Os(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Us),i.getVertexPosition(l,Ls),i.getVertexPosition(c,Ds);let h=lu(i,t,e,n,Us,Ls,Ds,wc);if(h){let u=new C;ti.getBarycoord(wc,Us,Ls,Ds,u),s&&(h.uv=ti.getInterpolatedAttribute(s,o,l,c,u,new pt)),r&&(h.uv1=ti.getInterpolatedAttribute(r,o,l,c,u,new pt)),a&&(h.normal=ti.getInterpolatedAttribute(a,o,l,c,u,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new C,materialIndex:0};ti.getNormal(Us,Ls,Ds,d.normal),h.face=d,h.barycoord=u}return h}var cs=class i extends Oe{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,p=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,s,a,2),g("x","z","y",1,-1,t,n,-e,s,a,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ve(c,3)),this.setAttribute("normal",new ve(h,3)),this.setAttribute("uv",new ve(u,2));function g(v,m,f,b,x,_,L,A,R,U,E){let M=_/R,I=L/U,X=_/2,z=L/2,V=A/2,H=R+1,G=U+1,et=0,k=0,nt=new C;for(let at=0;at<G;at++){let dt=at*I-z;for(let lt=0;lt<H;lt++){let Dt=lt*M-X;nt[v]=Dt*b,nt[m]=dt*x,nt[f]=V,c.push(nt.x,nt.y,nt.z),nt[v]=0,nt[m]=0,nt[f]=A>0?1:-1,h.push(nt.x,nt.y,nt.z),u.push(lt/R),u.push(1-at/U),et+=1}}for(let at=0;at<U;at++)for(let dt=0;dt<R;dt++){let lt=d+dt+H*at,Dt=d+dt+H*(at+1),K=d+(dt+1)+H*(at+1),rt=d+(dt+1)+H*at;l.push(lt,Dt,rt),l.push(Dt,K,rt),k+=6}o.addGroup(p,k,E),p+=k,d+=et}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Bi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Le(i){let t={};for(let e=0;e<i.length;e++){let n=Bi(i[e]);for(let s in n)t[s]=n[s]}return t}function hu(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Tl(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:jt.workingColorSpace}var uu={clone:Bi,merge:Le},du=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,fu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,fn=class extends Wn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=du,this.fragmentShader=fu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Bi(t.uniforms),this.uniformsGroups=hu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},cr=class extends Ie{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ce,this.projectionMatrix=new ce,this.projectionMatrixInverse=new ce,this.coordinateSystem=bn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},On=new C,Rc=new pt,Ac=new pt,Ce=class extends cr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=as*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ts*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return as*2*Math.atan(Math.tan(ts*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){On.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(On.x,On.y).multiplyScalar(-t/On.z),On.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(On.x,On.y).multiplyScalar(-t/On.z)}getViewSize(t,e){return this.getViewBounds(t,Rc,Ac),e.subVectors(Ac,Rc)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ts*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Si=-90,bi=1,na=class extends Ie{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ce(Si,bi,t,e);s.layers=this.layers,this.add(s);let r=new Ce(Si,bi,t,e);r.layers=this.layers,this.add(r);let a=new Ce(Si,bi,t,e);a.layers=this.layers,this.add(a);let o=new Ce(Si,bi,t,e);o.layers=this.layers,this.add(o);let l=new Ce(Si,bi,t,e);l.layers=this.layers,this.add(l);let c=new Ce(Si,bi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===bn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===tr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},lr=class extends We{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Li,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ia=class extends Rn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new lr(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:un}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new cs(5,5,5),r=new fn({name:"CubemapFromEquirect",uniforms:Bi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Fe,blending:Hn});r.uniforms.tEquirect.value=e;let a=new de(s,r),o=e.minFilter;return e.minFilter===ii&&(e.minFilter=un),new na(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},to=new C,pu=new C,mu=new Wt,Mn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=to.subVectors(n,e).cross(pu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(to),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||mu.getNormalMatrix(t),s=this.coplanarPoint(to).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},$n=new Oi,Bs=new C,ls=class{constructor(t=new Mn,e=new Mn,n=new Mn,s=new Mn,r=new Mn,a=new Mn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=bn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],p=s[8],g=s[9],v=s[10],m=s[11],f=s[12],b=s[13],x=s[14],_=s[15];if(n[0].setComponents(l-r,d-c,m-p,_-f).normalize(),n[1].setComponents(l+r,d+c,m+p,_+f).normalize(),n[2].setComponents(l+a,d+h,m+g,_+b).normalize(),n[3].setComponents(l-a,d-h,m-g,_-b).normalize(),n[4].setComponents(l-o,d-u,m-v,_-x).normalize(),e===bn)n[5].setComponents(l+o,d+u,m+v,_+x).normalize();else if(e===tr)n[5].setComponents(o,u,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(t){return $n.center.set(0,0,0),$n.radius=.7071067811865476,$n.applyMatrix4(t.matrixWorld),this.intersectsSphere($n)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Bs.x=s.normal.x>0?t.max.x:t.min.x,Bs.y=s.normal.y>0?t.max.y:t.min.y,Bs.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Bs)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function wl(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function gu(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((p,g)=>p.start-g.start);let d=0;for(let p=1;p<u.length;p++){let g=u[d],v=u[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++d,u[d]=v)}u.length=d+1;for(let p=0,g=u.length;p<g;p++){let v=u[p];i.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Be=class i extends Oe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,p=[],g=[],v=[],m=[];for(let f=0;f<h;f++){let b=f*d-a;for(let x=0;x<c;x++){let _=x*u-r;g.push(_,-b,0),v.push(0,0,1),m.push(x/o),m.push(1-f/l)}}for(let f=0;f<l;f++)for(let b=0;b<o;b++){let x=b+c*f,_=b+c*(f+1),L=b+1+c*(f+1),A=b+1+c*f;p.push(x,_,A),p.push(_,L,A)}this.setIndex(p),this.setAttribute("position",new ve(g,3)),this.setAttribute("normal",new ve(v,3)),this.setAttribute("uv",new ve(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},_u=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,xu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,vu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,yu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Su=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Eu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Tu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,wu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ru=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Au=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Iu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Pu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Uu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Lu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Du=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Nu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Fu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ou=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Bu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,zu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Hu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ku=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Vu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Gu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ju=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Xu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Yu="gl_FragColor = linearToOutputTexel( gl_FragColor );",qu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,$u=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Zu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ku=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Qu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ju=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,td=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ed=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,id=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,rd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,od=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ad=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,cd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ld=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,hd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ud=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,dd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,fd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,pd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,md=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,gd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,_d=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,xd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,vd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,yd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Md=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ed=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Td=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,wd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ad=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Cd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Id=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Pd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ud=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ld=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Nd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Fd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Od=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,zd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Hd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Wd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Xd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Yd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,qd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$d=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Kd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Qd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,jd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,tf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ef=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,nf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,rf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,of=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,af=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,cf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,lf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,hf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,uf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,df=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ff=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,pf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,mf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,gf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,_f=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ef=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Tf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,wf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Rf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Af=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,If=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Uf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Df=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ff=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Of=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Bf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,zf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Vf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Xf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Yf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$f=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:_u,alphahash_pars_fragment:xu,alphamap_fragment:vu,alphamap_pars_fragment:yu,alphatest_fragment:Mu,alphatest_pars_fragment:Su,aomap_fragment:bu,aomap_pars_fragment:Eu,batching_pars_vertex:Tu,batching_vertex:wu,begin_vertex:Ru,beginnormal_vertex:Au,bsdfs:Cu,iridescence_fragment:Iu,bumpmap_pars_fragment:Pu,clipping_planes_fragment:Uu,clipping_planes_pars_fragment:Lu,clipping_planes_pars_vertex:Du,clipping_planes_vertex:Nu,color_fragment:Fu,color_pars_fragment:Ou,color_pars_vertex:Bu,color_vertex:zu,common:Hu,cube_uv_reflection_fragment:ku,defaultnormal_vertex:Vu,displacementmap_pars_vertex:Gu,displacementmap_vertex:Wu,emissivemap_fragment:Ju,emissivemap_pars_fragment:Xu,colorspace_fragment:Yu,colorspace_pars_fragment:qu,envmap_fragment:$u,envmap_common_pars_fragment:Zu,envmap_pars_fragment:Ku,envmap_pars_vertex:Qu,envmap_physical_pars_fragment:ld,envmap_vertex:ju,fog_vertex:td,fog_pars_vertex:ed,fog_fragment:nd,fog_pars_fragment:id,gradientmap_pars_fragment:sd,lightmap_pars_fragment:rd,lights_lambert_fragment:od,lights_lambert_pars_fragment:ad,lights_pars_begin:cd,lights_toon_fragment:hd,lights_toon_pars_fragment:ud,lights_phong_fragment:dd,lights_phong_pars_fragment:fd,lights_physical_fragment:pd,lights_physical_pars_fragment:md,lights_fragment_begin:gd,lights_fragment_maps:_d,lights_fragment_end:xd,logdepthbuf_fragment:vd,logdepthbuf_pars_fragment:yd,logdepthbuf_pars_vertex:Md,logdepthbuf_vertex:Sd,map_fragment:bd,map_pars_fragment:Ed,map_particle_fragment:Td,map_particle_pars_fragment:wd,metalnessmap_fragment:Rd,metalnessmap_pars_fragment:Ad,morphinstance_vertex:Cd,morphcolor_vertex:Id,morphnormal_vertex:Pd,morphtarget_pars_vertex:Ud,morphtarget_vertex:Ld,normal_fragment_begin:Dd,normal_fragment_maps:Nd,normal_pars_fragment:Fd,normal_pars_vertex:Od,normal_vertex:Bd,normalmap_pars_fragment:zd,clearcoat_normal_fragment_begin:Hd,clearcoat_normal_fragment_maps:kd,clearcoat_pars_fragment:Vd,iridescence_pars_fragment:Gd,opaque_fragment:Wd,packing:Jd,premultiplied_alpha_fragment:Xd,project_vertex:Yd,dithering_fragment:qd,dithering_pars_fragment:$d,roughnessmap_fragment:Zd,roughnessmap_pars_fragment:Kd,shadowmap_pars_fragment:Qd,shadowmap_pars_vertex:jd,shadowmap_vertex:tf,shadowmask_pars_fragment:ef,skinbase_vertex:nf,skinning_pars_vertex:sf,skinning_vertex:rf,skinnormal_vertex:of,specularmap_fragment:af,specularmap_pars_fragment:cf,tonemapping_fragment:lf,tonemapping_pars_fragment:hf,transmission_fragment:uf,transmission_pars_fragment:df,uv_pars_fragment:ff,uv_pars_vertex:pf,uv_vertex:mf,worldpos_vertex:gf,background_vert:_f,background_frag:xf,backgroundCube_vert:vf,backgroundCube_frag:yf,cube_vert:Mf,cube_frag:Sf,depth_vert:bf,depth_frag:Ef,distanceRGBA_vert:Tf,distanceRGBA_frag:wf,equirect_vert:Rf,equirect_frag:Af,linedashed_vert:Cf,linedashed_frag:If,meshbasic_vert:Pf,meshbasic_frag:Uf,meshlambert_vert:Lf,meshlambert_frag:Df,meshmatcap_vert:Nf,meshmatcap_frag:Ff,meshnormal_vert:Of,meshnormal_frag:Bf,meshphong_vert:zf,meshphong_frag:Hf,meshphysical_vert:kf,meshphysical_frag:Vf,meshtoon_vert:Gf,meshtoon_frag:Wf,points_vert:Jf,points_frag:Xf,shadow_vert:Yf,shadow_frag:qf,sprite_vert:$f,sprite_frag:Zf},gt={common:{diffuse:{value:new Bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Bt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Bt(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},hn={basic:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)},specular:{value:new Bt(1118481)},shininess:{value:30}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:Le([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:Le([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:Le([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:Le([gt.points,gt.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:Le([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:Le([gt.common,gt.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:Le([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:Le([gt.sprite,gt.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distanceRGBA:{uniforms:Le([gt.common,gt.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distanceRGBA_vert,fragmentShader:Yt.distanceRGBA_frag},shadow:{uniforms:Le([gt.lights,gt.fog,{color:{value:new Bt(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};hn.physical={uniforms:Le([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Bt(0)},specularColor:{value:new Bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var zs={r:0,b:0,g:0},Zn=new dn,Kf=new ce;function Qf(i,t,e,n,s,r,a){let o=new Bt(0),l=r===!0?0:1,c,h,u=null,d=0,p=null;function g(b){let x=b.isScene===!0?b.background:null;return x&&x.isTexture&&(x=(b.backgroundBlurriness>0?e:t).get(x)),x}function v(b){let x=!1,_=g(b);_===null?f(o,l):_&&_.isColor&&(f(_,1),x=!0);let L=i.xr.getEnvironmentBlendMode();L==="additive"?n.buffers.color.setClear(0,0,0,1,a):L==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(b,x){let _=g(x);_&&(_.isCubeTexture||_.mapping===wr)?(h===void 0&&(h=new de(new cs(1,1,1),new fn({name:"BackgroundCubeMaterial",uniforms:Bi(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(L,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Zn.copy(x.backgroundRotation),Zn.x*=-1,Zn.y*=-1,Zn.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Zn.y*=-1,Zn.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Kf.makeRotationFromEuler(Zn)),h.material.toneMapped=jt.getTransfer(_.colorSpace)!==oe,(u!==_||d!==_.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,d=_.version,p=i.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new de(new Be(2,2),new fn({name:"BackgroundMaterial",uniforms:Bi(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=jt.getTransfer(_.colorSpace)!==oe,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||d!==_.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,d=_.version,p=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function f(b,x){b.getRGB(zs,Tl(i)),n.buffers.color.setClear(zs.r,zs.g,zs.b,x,a)}return{getClearColor:function(){return o},setClearColor:function(b,x=1){o.set(b),l=x,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,f(o,l)},render:v,addToRenderList:m}}function jf(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(M,I,X,z,V){let H=!1,G=u(z,X,I);r!==G&&(r=G,c(r.object)),H=p(M,z,X,V),H&&g(M,z,X,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,_(M,I,X,z),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,I,X){let z=X.wireframe===!0,V=n[M.id];V===void 0&&(V={},n[M.id]=V);let H=V[I.id];H===void 0&&(H={},V[I.id]=H);let G=H[z];return G===void 0&&(G=d(l()),H[z]=G),G}function d(M){let I=[],X=[],z=[];for(let V=0;V<e;V++)I[V]=0,X[V]=0,z[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:X,attributeDivisors:z,object:M,attributes:{},index:null}}function p(M,I,X,z){let V=r.attributes,H=I.attributes,G=0,et=X.getAttributes();for(let k in et)if(et[k].location>=0){let at=V[k],dt=H[k];if(dt===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(dt=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(dt=M.instanceColor)),at===void 0||at.attribute!==dt||dt&&at.data!==dt.data)return!0;G++}return r.attributesNum!==G||r.index!==z}function g(M,I,X,z){let V={},H=I.attributes,G=0,et=X.getAttributes();for(let k in et)if(et[k].location>=0){let at=H[k];at===void 0&&(k==="instanceMatrix"&&M.instanceMatrix&&(at=M.instanceMatrix),k==="instanceColor"&&M.instanceColor&&(at=M.instanceColor));let dt={};dt.attribute=at,at&&at.data&&(dt.data=at.data),V[k]=dt,G++}r.attributes=V,r.attributesNum=G,r.index=z}function v(){let M=r.newAttributes;for(let I=0,X=M.length;I<X;I++)M[I]=0}function m(M){f(M,0)}function f(M,I){let X=r.newAttributes,z=r.enabledAttributes,V=r.attributeDivisors;X[M]=1,z[M]===0&&(i.enableVertexAttribArray(M),z[M]=1),V[M]!==I&&(i.vertexAttribDivisor(M,I),V[M]=I)}function b(){let M=r.newAttributes,I=r.enabledAttributes;for(let X=0,z=I.length;X<z;X++)I[X]!==M[X]&&(i.disableVertexAttribArray(X),I[X]=0)}function x(M,I,X,z,V,H,G){G===!0?i.vertexAttribIPointer(M,I,X,V,H):i.vertexAttribPointer(M,I,X,z,V,H)}function _(M,I,X,z){v();let V=z.attributes,H=X.getAttributes(),G=I.defaultAttributeValues;for(let et in H){let k=H[et];if(k.location>=0){let nt=V[et];if(nt===void 0&&(et==="instanceMatrix"&&M.instanceMatrix&&(nt=M.instanceMatrix),et==="instanceColor"&&M.instanceColor&&(nt=M.instanceColor)),nt!==void 0){let at=nt.normalized,dt=nt.itemSize,lt=t.get(nt);if(lt===void 0)continue;let Dt=lt.buffer,K=lt.type,rt=lt.bytesPerElement,St=K===i.INT||K===i.UNSIGNED_INT||nt.gpuType===za;if(nt.isInterleavedBufferAttribute){let ht=nt.data,Lt=ht.stride,zt=nt.offset;if(ht.isInstancedInterleavedBuffer){for(let Nt=0;Nt<k.locationSize;Nt++)f(k.location+Nt,ht.meshPerAttribute);M.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ht.meshPerAttribute*ht.count)}else for(let Nt=0;Nt<k.locationSize;Nt++)m(k.location+Nt);i.bindBuffer(i.ARRAY_BUFFER,Dt);for(let Nt=0;Nt<k.locationSize;Nt++)x(k.location+Nt,dt/k.locationSize,K,at,Lt*rt,(zt+dt/k.locationSize*Nt)*rt,St)}else{if(nt.isInstancedBufferAttribute){for(let ht=0;ht<k.locationSize;ht++)f(k.location+ht,nt.meshPerAttribute);M.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let ht=0;ht<k.locationSize;ht++)m(k.location+ht);i.bindBuffer(i.ARRAY_BUFFER,Dt);for(let ht=0;ht<k.locationSize;ht++)x(k.location+ht,dt/k.locationSize,K,at,dt*rt,dt/k.locationSize*ht*rt,St)}}else if(G!==void 0){let at=G[et];if(at!==void 0)switch(at.length){case 2:i.vertexAttrib2fv(k.location,at);break;case 3:i.vertexAttrib3fv(k.location,at);break;case 4:i.vertexAttrib4fv(k.location,at);break;default:i.vertexAttrib1fv(k.location,at)}}}}b()}function L(){U();for(let M in n){let I=n[M];for(let X in I){let z=I[X];for(let V in z)h(z[V].object),delete z[V];delete I[X]}delete n[M]}}function A(M){if(n[M.id]===void 0)return;let I=n[M.id];for(let X in I){let z=I[X];for(let V in z)h(z[V].object),delete z[V];delete I[X]}delete n[M.id]}function R(M){for(let I in n){let X=n[I];if(X[M.id]===void 0)continue;let z=X[M.id];for(let V in z)h(z[V].object),delete z[V];delete X[M.id]}}function U(){E(),a=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:U,resetDefaultState:E,dispose:L,releaseStatesOfGeometry:A,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:m,disableUnusedAttributes:b}}function tp(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];e.update(p,n,1)}function l(c,h,u,d){if(u===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*d[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function ep(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==rn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let U=R===vs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==wn&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Sn&&!U)}function l(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:b,maxVaryings:x,maxFragmentUniforms:_,vertexTextures:L,maxSamples:A}}function np(i){let t=this,e=null,n=0,s=!1,r=!1,a=new Mn,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){let g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,f=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let b=r?0:n,x=b*4,_=f.clippingState||null;l.value=_,_=h(g,d,x,p);for(let L=0;L!==x;++L)_[L]=e[L];f.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,g!==!0||m===null){let f=p+v*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<f)&&(m=new Float32Array(f));for(let x=0,_=p;x!==v;++x,_+=4)a.copy(u[x]).applyMatrix4(b,o),a.normal.toArray(m,_),m[_+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function ip(i){let t=new WeakMap;function e(a,o){return o===So?a.mapping=Li:o===bo&&(a.mapping=Di),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===So||o===bo)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new ia(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var hr=class extends cr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},wi=4,Cc=[.125,.215,.35,.446,.526,.582],ei=20,eo=new hr,Ic=new Bt,no=null,io=0,so=0,ro=!1,Qn=(1+Math.sqrt(5))/2,Ei=1/Qn,Pc=[new C(-Qn,Ei,0),new C(Qn,Ei,0),new C(-Ei,0,Qn),new C(Ei,0,Qn),new C(0,Qn,-Ei),new C(0,Qn,Ei),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],zi=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){no=this._renderer.getRenderTarget(),io=this._renderer.getActiveCubeFace(),so=this._renderer.getActiveMipmapLevel(),ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Dc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(no,io,so),this._renderer.xr.enabled=ro,t.scissorTest=!1,Hs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Li||t.mapping===Di?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),no=this._renderer.getRenderTarget(),io=this._renderer.getActiveCubeFace(),so=this._renderer.getActiveMipmapLevel(),ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:un,minFilter:un,generateMipmaps:!1,type:vs,format:rn,colorSpace:Gi,depthBuffer:!1},s=Uc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Uc(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=sp(r)),this._blurMaterial=rp(r,t,e)}return s}_compileMaterial(t){let e=new de(this._lodPlanes[0],t);this._renderer.compile(e,eo)}_sceneToCubeUV(t,e,n,s){let o=new Ce(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Ic),h.toneMapping=kn,h.autoClear=!1;let p=new Xe({name:"PMREM.Background",side:Fe,depthWrite:!1,depthTest:!1}),g=new de(new cs,p),v=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,v=!0):(p.color.copy(Ic),v=!0);for(let f=0;f<6;f++){let b=f%3;b===0?(o.up.set(0,l[f],0),o.lookAt(c[f],0,0)):b===1?(o.up.set(0,0,l[f]),o.lookAt(0,c[f],0)):(o.up.set(0,l[f],0),o.lookAt(0,0,c[f]));let x=this._cubeSize;Hs(s,b*x,f>2?x:0,x,x),h.setRenderTarget(s),v&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Li||t.mapping===Di;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Dc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lc());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new de(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Hs(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,eo)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Pc[(s-r-1)%Pc.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new de(this._lodPlanes[s],c),d=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ei-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):ei;m>ei&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ei}`);let f=[],b=0;for(let R=0;R<ei;++R){let U=R/v,E=Math.exp(-U*U/2);f.push(E),R===0?b+=E:R<m&&(b+=2*E)}for(let R=0;R<f.length;R++)f[R]=f[R]/b;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-n;let _=this._sizeLods[s],L=3*_*(s>x-wi?s-x+wi:0),A=4*(this._cubeSize-_);Hs(e,L,A,3*_,2*_),l.setRenderTarget(e),l.render(u,eo)}};function sp(i){let t=[],e=[],n=[],s=i,r=i-wi+1+Cc.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-wi?l=Cc[a-i+wi-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,v=3,m=2,f=1,b=new Float32Array(v*g*p),x=new Float32Array(m*g*p),_=new Float32Array(f*g*p);for(let A=0;A<p;A++){let R=A%3*2/3-1,U=A>2?0:-1,E=[R,U,0,R+2/3,U,0,R+2/3,U+1,0,R,U,0,R+2/3,U+1,0,R,U+1,0];b.set(E,v*g*A),x.set(d,m*g*A);let M=[A,A,A,A,A,A];_.set(M,f*g*A)}let L=new Oe;L.setAttribute("position",new De(b,v)),L.setAttribute("uv",new De(x,m)),L.setAttribute("faceIndex",new De(_,f)),t.push(L),s>wi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Uc(i,t,e){let n=new Rn(i,t,e);return n.texture.mapping=wr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Hs(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function rp(i,t,e){let n=new Float32Array(ei),s=new C(0,1,0);return new fn({name:"SphericalGaussianBlur",defines:{n:ei,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Xa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Lc(){return new fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Xa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Dc(){return new fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Xa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function op(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===So||l===bo,h=l===Li||l===Di;if(c||h){let u=t.get(o),d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new zi(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let p=o.image;return c&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new zi(i)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function ap(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Qi("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function cp(i,t,e,n){let s={},r=new WeakMap;function a(u){let d=u.target;d.index!==null&&t.remove(d.index);for(let g in d.attributes)t.remove(d.attributes[g]);for(let g in d.morphAttributes){let v=d.morphAttributes[g];for(let m=0,f=v.length;m<f;m++)t.remove(v[m])}d.removeEventListener("dispose",a),delete s[d.id];let p=r.get(d);p&&(t.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function l(u){let d=u.attributes;for(let g in d)t.update(d[g],i.ARRAY_BUFFER);let p=u.morphAttributes;for(let g in p){let v=p[g];for(let m=0,f=v.length;m<f;m++)t.update(v[m],i.ARRAY_BUFFER)}}function c(u){let d=[],p=u.index,g=u.attributes.position,v=0;if(p!==null){let b=p.array;v=p.version;for(let x=0,_=b.length;x<_;x+=3){let L=b[x+0],A=b[x+1],R=b[x+2];d.push(L,A,A,R,R,L)}}else if(g!==void 0){let b=g.array;v=g.version;for(let x=0,_=b.length/3-1;x<_;x+=3){let L=x+0,A=x+1,R=x+2;d.push(L,A,A,R,R,L)}}else return;let m=new(bl(d)?ar:or)(d,1);m.version=v;let f=r.get(u);f&&t.remove(f),r.set(u,m)}function h(u){let d=r.get(u);if(d){let p=u.index;p!==null&&d.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function lp(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,p){i.drawElements(n,p,r,d*a),e.update(p,n,1)}function c(d,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,d*a,g),e.update(p,n,g))}function h(d,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,g);let m=0;for(let f=0;f<g;f++)m+=p[f];e.update(m,n,1)}function u(d,p,g,v){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let f=0;f<d.length;f++)c(d[f]/a,p[f],v[f]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,v,0,g);let f=0;for(let b=0;b<g;b++)f+=p[b]*v[b];e.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function hp(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function up(i,t,e){let n=new WeakMap,s=new ae;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let E=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],x=0;p===!0&&(x=1),g===!0&&(x=2),v===!0&&(x=3);let _=o.attributes.position.count*x,L=1;_>t.maxTextureSize&&(L=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let A=new Float32Array(_*L*4*u),R=new ir(A,_,L,u);R.type=Sn,R.needsUpdate=!0;let U=x*4;for(let M=0;M<u;M++){let I=m[M],X=f[M],z=b[M],V=_*L*4*M;for(let H=0;H<I.count;H++){let G=H*U;p===!0&&(s.fromBufferAttribute(I,H),A[V+G+0]=s.x,A[V+G+1]=s.y,A[V+G+2]=s.z,A[V+G+3]=0),g===!0&&(s.fromBufferAttribute(X,H),A[V+G+4]=s.x,A[V+G+5]=s.y,A[V+G+6]=s.z,A[V+G+7]=0),v===!0&&(s.fromBufferAttribute(z,H),A[V+G+8]=s.x,A[V+G+9]=s.y,A[V+G+10]=s.z,A[V+G+11]=z.itemSize===4?s.w:1)}}d={count:u,texture:R,size:new pt(_,L)},n.set(o,d),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function dp(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var ur=class extends We{constructor(t,e,n,s,r,a,o,l,c,h=Ci){if(h!==Ci&&h!==Fi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ci&&(n=si),n===void 0&&h===Fi&&(n=Ni),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:on,this.minFilter=l!==void 0?l:on,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Rl=new We,Nc=new ur(1,1),Al=new ir,Cl=new ea,Il=new lr,Fc=[],Oc=[],Bc=new Float32Array(16),zc=new Float32Array(9),Hc=new Float32Array(4);function Wi(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Fc[s];if(r===void 0&&(r=new Float32Array(s),Fc[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Me(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Se(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ar(i,t){let e=Oc[t];e===void 0&&(e=new Int32Array(t),Oc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function fp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function pp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2fv(this.addr,t),Se(e,t)}}function mp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Me(e,t))return;i.uniform3fv(this.addr,t),Se(e,t)}}function gp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4fv(this.addr,t),Se(e,t)}}function _p(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,n))return;Hc.set(n),i.uniformMatrix2fv(this.addr,!1,Hc),Se(e,n)}}function xp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,n))return;zc.set(n),i.uniformMatrix3fv(this.addr,!1,zc),Se(e,n)}}function vp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Me(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Se(e,t)}else{if(Me(e,n))return;Bc.set(n),i.uniformMatrix4fv(this.addr,!1,Bc),Se(e,n)}}function yp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Mp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2iv(this.addr,t),Se(e,t)}}function Sp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;i.uniform3iv(this.addr,t),Se(e,t)}}function bp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4iv(this.addr,t),Se(e,t)}}function Ep(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Tp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Me(e,t))return;i.uniform2uiv(this.addr,t),Se(e,t)}}function wp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Me(e,t))return;i.uniform3uiv(this.addr,t),Se(e,t)}}function Rp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Me(e,t))return;i.uniform4uiv(this.addr,t),Se(e,t)}}function Ap(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Nc.compareFunction=Sl,r=Nc):r=Rl,e.setTexture2D(t||r,s)}function Cp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Cl,s)}function Ip(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Il,s)}function Pp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Al,s)}function Up(i){switch(i){case 5126:return fp;case 35664:return pp;case 35665:return mp;case 35666:return gp;case 35674:return _p;case 35675:return xp;case 35676:return vp;case 5124:case 35670:return yp;case 35667:case 35671:return Mp;case 35668:case 35672:return Sp;case 35669:case 35673:return bp;case 5125:return Ep;case 36294:return Tp;case 36295:return wp;case 36296:return Rp;case 35678:case 36198:case 36298:case 36306:case 35682:return Ap;case 35679:case 36299:case 36307:return Cp;case 35680:case 36300:case 36308:case 36293:return Ip;case 36289:case 36303:case 36311:case 36292:return Pp}}function Lp(i,t){i.uniform1fv(this.addr,t)}function Dp(i,t){let e=Wi(t,this.size,2);i.uniform2fv(this.addr,e)}function Np(i,t){let e=Wi(t,this.size,3);i.uniform3fv(this.addr,e)}function Fp(i,t){let e=Wi(t,this.size,4);i.uniform4fv(this.addr,e)}function Op(i,t){let e=Wi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Bp(i,t){let e=Wi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function zp(i,t){let e=Wi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Hp(i,t){i.uniform1iv(this.addr,t)}function kp(i,t){i.uniform2iv(this.addr,t)}function Vp(i,t){i.uniform3iv(this.addr,t)}function Gp(i,t){i.uniform4iv(this.addr,t)}function Wp(i,t){i.uniform1uiv(this.addr,t)}function Jp(i,t){i.uniform2uiv(this.addr,t)}function Xp(i,t){i.uniform3uiv(this.addr,t)}function Yp(i,t){i.uniform4uiv(this.addr,t)}function qp(i,t,e){let n=this.cache,s=t.length,r=Ar(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),Se(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Rl,r[a])}function $p(i,t,e){let n=this.cache,s=t.length,r=Ar(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),Se(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Cl,r[a])}function Zp(i,t,e){let n=this.cache,s=t.length,r=Ar(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),Se(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Il,r[a])}function Kp(i,t,e){let n=this.cache,s=t.length,r=Ar(e,s);Me(n,r)||(i.uniform1iv(this.addr,r),Se(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Al,r[a])}function Qp(i){switch(i){case 5126:return Lp;case 35664:return Dp;case 35665:return Np;case 35666:return Fp;case 35674:return Op;case 35675:return Bp;case 35676:return zp;case 5124:case 35670:return Hp;case 35667:case 35671:return kp;case 35668:case 35672:return Vp;case 35669:case 35673:return Gp;case 5125:return Wp;case 36294:return Jp;case 36295:return Xp;case 36296:return Yp;case 35678:case 36198:case 36298:case 36306:case 35682:return qp;case 35679:case 36299:case 36307:return $p;case 35680:case 36300:case 36308:case 36293:return Zp;case 36289:case 36303:case 36311:case 36292:return Kp}}var sa=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Up(e.type)}},ra=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Qp(e.type)}},oa=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},oo=/(\w+)(\])?(\[|\.)?/g;function kc(i,t){i.seq.push(t),i.map[t.id]=t}function jp(i,t,e){let n=i.name,s=n.length;for(oo.lastIndex=0;;){let r=oo.exec(n),a=oo.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){kc(e,c===void 0?new sa(o,i,t):new ra(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new oa(o),kc(e,u)),e=u}}}var Pi=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);jp(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Vc(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var tm=37297,em=0;function nm(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Gc=new Wt;function im(i){jt._getMatrix(Gc,jt.workingColorSpace,i);let t=`mat3( ${Gc.elements.map(e=>e.toFixed(4))} )`;switch(jt.getTransfer(i)){case Rr:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Wc(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+nm(i.getShaderSource(t),a)}else return s}function sm(i,t){let e=im(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function rm(i,t){let e;switch(t){case mh:e="Linear";break;case gh:e="Reinhard";break;case _h:e="Cineon";break;case Ba:e="ACESFilmic";break;case vh:e="AgX";break;case yh:e="Neutral";break;case xh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ks=new C;function om(){jt.getLuminanceCoefficients(ks);let i=ks.x.toFixed(4),t=ks.y.toFixed(4),e=ks.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function am(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ji).join(`
`)}function cm(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function lm(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function ji(i){return i!==""}function Jc(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Xc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var hm=/^[ \t]*#include +<([\w\d./]+)>/gm;function aa(i){return i.replace(hm,dm)}var um=new Map;function dm(i,t){let e=Yt[t];if(e===void 0){let n=um.get(t);if(n!==void 0)e=Yt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return aa(e)}var fm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yc(i){return i.replace(fm,pm)}function pm(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function qc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function mm(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===cl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Oa?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===yn&&(t="SHADOWMAP_TYPE_VSM"),t}function gm(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Li:case Di:t="ENVMAP_TYPE_CUBE";break;case wr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function _m(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Di&&(t="ENVMAP_MODE_REFRACTION"),t}function xm(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ll:t="ENVMAP_BLENDING_MULTIPLY";break;case fh:t="ENVMAP_BLENDING_MIX";break;case ph:t="ENVMAP_BLENDING_ADD";break}return t}function vm(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function ym(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=mm(e),c=gm(e),h=_m(e),u=xm(e),d=vm(e),p=am(e),g=cm(r),v=s.createProgram(),m,f,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ji).join(`
`),m.length>0&&(m+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ji).join(`
`),f.length>0&&(f+=`
`)):(m=[qc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ji).join(`
`),f=[qc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==kn?"#define TONE_MAPPING":"",e.toneMapping!==kn?Yt.tonemapping_pars_fragment:"",e.toneMapping!==kn?rm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,sm("linearToOutputTexel",e.outputColorSpace),om(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ji).join(`
`)),a=aa(a),a=Jc(a,e),a=Xc(a,e),o=aa(o),o=Jc(o,e),o=Xc(o,e),a=Yc(a),o=Yc(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,f=["#define varying in",e.glslVersion===ac?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ac?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let x=b+m+a,_=b+f+o,L=Vc(s,s.VERTEX_SHADER,x),A=Vc(s,s.FRAGMENT_SHADER,_);s.attachShader(v,L),s.attachShader(v,A),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function R(I){if(i.debug.checkShaderErrors){let X=s.getProgramInfoLog(v).trim(),z=s.getShaderInfoLog(L).trim(),V=s.getShaderInfoLog(A).trim(),H=!0,G=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,L,A);else{let et=Wc(s,L,"vertex"),k=Wc(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+X+`
`+et+`
`+k)}else X!==""?console.warn("THREE.WebGLProgram: Program Info Log:",X):(z===""||V==="")&&(G=!1);G&&(I.diagnostics={runnable:H,programLog:X,vertexShader:{log:z,prefix:m},fragmentShader:{log:V,prefix:f}})}s.deleteShader(L),s.deleteShader(A),U=new Pi(s,v),E=lm(s,v)}let U;this.getUniforms=function(){return U===void 0&&R(this),U};let E;this.getAttributes=function(){return E===void 0&&R(this),E};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(v,tm)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=em++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=L,this.fragmentShader=A,this}var Mm=0,ca=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new la(t),e.set(t,n)),n}},la=class{constructor(t){this.id=Mm++,this.code=t,this.usedTimes=0}};function Sm(i,t,e,n,s,r,a){let o=new rr,l=new ca,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(E){return c.add(E),E===0?"uv":`uv${E}`}function m(E,M,I,X,z){let V=X.fog,H=z.geometry,G=E.isMeshStandardMaterial?X.environment:null,et=(E.isMeshStandardMaterial?e:t).get(E.envMap||G),k=et&&et.mapping===wr?et.image.height:null,nt=g[E.type];E.precision!==null&&(p=s.getMaxPrecision(E.precision),p!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",p,"instead."));let at=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,dt=at!==void 0?at.length:0,lt=0;H.morphAttributes.position!==void 0&&(lt=1),H.morphAttributes.normal!==void 0&&(lt=2),H.morphAttributes.color!==void 0&&(lt=3);let Dt,K,rt,St;if(nt){let ut=hn[nt];Dt=ut.vertexShader,K=ut.fragmentShader}else Dt=E.vertexShader,K=E.fragmentShader,l.update(E),rt=l.getVertexShaderID(E),St=l.getFragmentShaderID(E);let ht=i.getRenderTarget(),Lt=i.state.buffers.depth.getReversed(),zt=z.isInstancedMesh===!0,Nt=z.isBatchedMesh===!0,Jt=!!E.map,j=!!E.matcap,ot=!!et,w=!!E.aoMap,At=!!E.lightMap,it=!!E.bumpMap,yt=!!E.normalMap,ft=!!E.displacementMap,Ft=!!E.emissiveMap,Mt=!!E.metalnessMap,T=!!E.roughnessMap,y=E.anisotropy>0,B=E.clearcoat>0,Z=E.dispersion>0,Q=E.iridescence>0,$=E.sheen>0,bt=E.transmission>0,mt=y&&!!E.anisotropyMap,vt=B&&!!E.clearcoatMap,qt=B&&!!E.clearcoatNormalMap,st=B&&!!E.clearcoatRoughnessMap,Et=Q&&!!E.iridescenceMap,Ot=Q&&!!E.iridescenceThicknessMap,Ht=$&&!!E.sheenColorMap,Tt=$&&!!E.sheenRoughnessMap,$t=!!E.specularMap,kt=!!E.specularColorMap,se=!!E.specularIntensityMap,D=bt&&!!E.transmissionMap,_t=bt&&!!E.thicknessMap,Y=!!E.gradientMap,tt=!!E.alphaMap,O=E.alphaTest>0,P=!!E.alphaHash,q=!!E.extensions,Rt=kn;E.toneMapped&&(ht===null||ht.isXRRenderTarget===!0)&&(Rt=i.toneMapping);let wt={shaderID:nt,shaderType:E.type,shaderName:E.name,vertexShader:Dt,fragmentShader:K,defines:E.defines,customVertexShaderID:rt,customFragmentShaderID:St,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:p,batching:Nt,batchingColor:Nt&&z._colorsTexture!==null,instancing:zt,instancingColor:zt&&z.instanceColor!==null,instancingMorph:zt&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ht===null?i.outputColorSpace:ht.isXRRenderTarget===!0?ht.texture.colorSpace:Gi,alphaToCoverage:!!E.alphaToCoverage,map:Jt,matcap:j,envMap:ot,envMapMode:ot&&et.mapping,envMapCubeUVHeight:k,aoMap:w,lightMap:At,bumpMap:it,normalMap:yt,displacementMap:d&&ft,emissiveMap:Ft,normalMapObjectSpace:yt&&E.normalMapType===Eh,normalMapTangentSpace:yt&&E.normalMapType===Ml,metalnessMap:Mt,roughnessMap:T,anisotropy:y,anisotropyMap:mt,clearcoat:B,clearcoatMap:vt,clearcoatNormalMap:qt,clearcoatRoughnessMap:st,dispersion:Z,iridescence:Q,iridescenceMap:Et,iridescenceThicknessMap:Ot,sheen:$,sheenColorMap:Ht,sheenRoughnessMap:Tt,specularMap:$t,specularColorMap:kt,specularIntensityMap:se,transmission:bt,transmissionMap:D,thicknessMap:_t,gradientMap:Y,opaque:E.transparent===!1&&E.blending===Ai&&E.alphaToCoverage===!1,alphaMap:tt,alphaTest:O,alphaHash:P,combine:E.combine,mapUv:Jt&&v(E.map.channel),aoMapUv:w&&v(E.aoMap.channel),lightMapUv:At&&v(E.lightMap.channel),bumpMapUv:it&&v(E.bumpMap.channel),normalMapUv:yt&&v(E.normalMap.channel),displacementMapUv:ft&&v(E.displacementMap.channel),emissiveMapUv:Ft&&v(E.emissiveMap.channel),metalnessMapUv:Mt&&v(E.metalnessMap.channel),roughnessMapUv:T&&v(E.roughnessMap.channel),anisotropyMapUv:mt&&v(E.anisotropyMap.channel),clearcoatMapUv:vt&&v(E.clearcoatMap.channel),clearcoatNormalMapUv:qt&&v(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&v(E.clearcoatRoughnessMap.channel),iridescenceMapUv:Et&&v(E.iridescenceMap.channel),iridescenceThicknessMapUv:Ot&&v(E.iridescenceThicknessMap.channel),sheenColorMapUv:Ht&&v(E.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&v(E.sheenRoughnessMap.channel),specularMapUv:$t&&v(E.specularMap.channel),specularColorMapUv:kt&&v(E.specularColorMap.channel),specularIntensityMapUv:se&&v(E.specularIntensityMap.channel),transmissionMapUv:D&&v(E.transmissionMap.channel),thicknessMapUv:_t&&v(E.thicknessMap.channel),alphaMapUv:tt&&v(E.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(yt||y),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!H.attributes.uv&&(Jt||tt),fog:!!V,useFog:E.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Lt,skinning:z.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:lt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:Rt,decodeVideoTexture:Jt&&E.map.isVideoTexture===!0&&jt.getTransfer(E.map.colorSpace)===oe,decodeVideoTextureEmissive:Ft&&E.emissiveMap.isVideoTexture===!0&&jt.getTransfer(E.emissiveMap.colorSpace)===oe,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Ke,flipSided:E.side===Fe,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:q&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(q&&E.extensions.multiDraw===!0||Nt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return wt.vertexUv1s=c.has(1),wt.vertexUv2s=c.has(2),wt.vertexUv3s=c.has(3),c.clear(),wt}function f(E){let M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(let I in E.defines)M.push(I),M.push(E.defines[I]);return E.isRawShaderMaterial===!1&&(b(M,E),x(M,E),M.push(i.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function b(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function x(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),E.push(o.mask)}function _(E){let M=g[E.type],I;if(M){let X=hn[M];I=uu.clone(X.uniforms)}else I=E.uniforms;return I}function L(E,M){let I;for(let X=0,z=h.length;X<z;X++){let V=h[X];if(V.cacheKey===M){I=V,++I.usedTimes;break}}return I===void 0&&(I=new ym(i,M,E,r),h.push(I)),I}function A(E){if(--E.usedTimes===0){let M=h.indexOf(E);h[M]=h[h.length-1],h.pop(),E.destroy()}}function R(E){l.remove(E)}function U(){l.dispose()}return{getParameters:m,getProgramCacheKey:f,getUniforms:_,acquireProgram:L,releaseProgram:A,releaseShaderCache:R,programs:h,dispose:U}}function bm(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Em(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function $c(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Zc(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,p,g,v,m){let f=i[t];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[t]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=g,f.renderOrder=u.renderOrder,f.z=v,f.group=m),t++,f}function o(u,d,p,g,v,m){let f=a(u,d,p,g,v,m);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):e.push(f)}function l(u,d,p,g,v,m){let f=a(u,d,p,g,v,m);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function c(u,d){e.length>1&&e.sort(u||Em),n.length>1&&n.sort(d||$c),s.length>1&&s.sort(d||$c)}function h(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Tm(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Zc,i.set(n,[a])):s>=r.length?(a=new Zc,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function wm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Bt};break;case"SpotLight":e={position:new C,direction:new C,color:new Bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Bt,groundColor:new Bt};break;case"RectAreaLight":e={color:new Bt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function Rm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Am=0;function Cm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Im(i){let t=new wm,e=Rm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);let s=new C,r=new ce,a=new ce;function o(c){let h=0,u=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let p=0,g=0,v=0,m=0,f=0,b=0,x=0,_=0,L=0,A=0,R=0;c.sort(Cm);for(let E=0,M=c.length;E<M;E++){let I=c[E],X=I.color,z=I.intensity,V=I.distance,H=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=X.r*z,u+=X.g*z,d+=X.b*z;else if(I.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(I.sh.coefficients[G],z);R++}else if(I.isDirectionalLight){let G=t.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let et=I.shadow,k=e.get(I);k.shadowIntensity=et.intensity,k.shadowBias=et.bias,k.shadowNormalBias=et.normalBias,k.shadowRadius=et.radius,k.shadowMapSize=et.mapSize,n.directionalShadow[p]=k,n.directionalShadowMap[p]=H,n.directionalShadowMatrix[p]=I.shadow.matrix,b++}n.directional[p]=G,p++}else if(I.isSpotLight){let G=t.get(I);G.position.setFromMatrixPosition(I.matrixWorld),G.color.copy(X).multiplyScalar(z),G.distance=V,G.coneCos=Math.cos(I.angle),G.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),G.decay=I.decay,n.spot[v]=G;let et=I.shadow;if(I.map&&(n.spotLightMap[L]=I.map,L++,et.updateMatrices(I),I.castShadow&&A++),n.spotLightMatrix[v]=et.matrix,I.castShadow){let k=e.get(I);k.shadowIntensity=et.intensity,k.shadowBias=et.bias,k.shadowNormalBias=et.normalBias,k.shadowRadius=et.radius,k.shadowMapSize=et.mapSize,n.spotShadow[v]=k,n.spotShadowMap[v]=H,_++}v++}else if(I.isRectAreaLight){let G=t.get(I);G.color.copy(X).multiplyScalar(z),G.halfWidth.set(I.width*.5,0,0),G.halfHeight.set(0,I.height*.5,0),n.rectArea[m]=G,m++}else if(I.isPointLight){let G=t.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),G.distance=I.distance,G.decay=I.decay,I.castShadow){let et=I.shadow,k=e.get(I);k.shadowIntensity=et.intensity,k.shadowBias=et.bias,k.shadowNormalBias=et.normalBias,k.shadowRadius=et.radius,k.shadowMapSize=et.mapSize,k.shadowCameraNear=et.camera.near,k.shadowCameraFar=et.camera.far,n.pointShadow[g]=k,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=I.shadow.matrix,x++}n.point[g]=G,g++}else if(I.isHemisphereLight){let G=t.get(I);G.skyColor.copy(I.color).multiplyScalar(z),G.groundColor.copy(I.groundColor).multiplyScalar(z),n.hemi[f]=G,f++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let U=n.hash;(U.directionalLength!==p||U.pointLength!==g||U.spotLength!==v||U.rectAreaLength!==m||U.hemiLength!==f||U.numDirectionalShadows!==b||U.numPointShadows!==x||U.numSpotShadows!==_||U.numSpotMaps!==L||U.numLightProbes!==R)&&(n.directional.length=p,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=_+L-A,n.spotLightMap.length=L,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=R,U.directionalLength=p,U.pointLength=g,U.spotLength=v,U.rectAreaLength=m,U.hemiLength=f,U.numDirectionalShadows=b,U.numPointShadows=x,U.numSpotShadows=_,U.numSpotMaps=L,U.numLightProbes=R,n.version=Am++)}function l(c,h){let u=0,d=0,p=0,g=0,v=0,m=h.matrixWorldInverse;for(let f=0,b=c.length;f<b;f++){let x=c[f];if(x.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),u++}else if(x.isSpotLight){let _=n.spot[p];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),p++}else if(x.isRectAreaLight){let _=n.rectArea[g];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),_.halfWidth.set(x.width*.5,0,0),_.halfHeight.set(0,x.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){let _=n.point[d];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){let _=n.hemi[v];_.direction.setFromMatrixPosition(x.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:n}}function Kc(i){let t=new Im(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Pm(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Kc(i),t.set(s,[o])):r>=a.length?(o=new Kc(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var ha=class extends Wn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Sh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ua=class extends Wn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Um=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Lm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Dm(i,t,e){let n=new ls,s=new pt,r=new pt,a=new ae,o=new ha({depthPacking:bh}),l=new ua,c={},h=e.maxTextureSize,u={[Vn]:Fe,[Fe]:Vn,[Ke]:Ke},d=new fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pt},radius:{value:4}},vertexShader:Um,fragmentShader:Lm}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let g=new Oe;g.setAttribute("position",new De(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new de(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=cl;let f=this.type;this.render=function(A,R,U){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;let E=i.getRenderTarget(),M=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),X=i.state;X.setBlending(Hn),X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);let z=f!==yn&&this.type===yn,V=f===yn&&this.type!==yn;for(let H=0,G=A.length;H<G;H++){let et=A[H],k=et.shadow;if(k===void 0){console.warn("THREE.WebGLShadowMap:",et,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;s.copy(k.mapSize);let nt=k.getFrameExtents();if(s.multiply(nt),r.copy(k.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/nt.x),s.x=r.x*nt.x,k.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/nt.y),s.y=r.y*nt.y,k.mapSize.y=r.y)),k.map===null||z===!0||V===!0){let dt=this.type!==yn?{minFilter:on,magFilter:on}:{};k.map!==null&&k.map.dispose(),k.map=new Rn(s.x,s.y,dt),k.map.texture.name=et.name+".shadowMap",k.camera.updateProjectionMatrix()}i.setRenderTarget(k.map),i.clear();let at=k.getViewportCount();for(let dt=0;dt<at;dt++){let lt=k.getViewport(dt);a.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),X.viewport(a),k.updateMatrices(et,dt),n=k.getFrustum(),_(R,U,k.camera,et,this.type)}k.isPointLightShadow!==!0&&this.type===yn&&b(k,U),k.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(E,M,I)};function b(A,R){let U=t.update(v);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,p.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Rn(s.x,s.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(R,null,U,d,v,null),p.uniforms.shadow_pass.value=A.mapPass.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(R,null,U,p,v,null)}function x(A,R,U,E){let M=null,I=U.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(I!==void 0)M=I;else if(M=U.isPointLight===!0?l:o,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let X=M.uuid,z=R.uuid,V=c[X];V===void 0&&(V={},c[X]=V);let H=V[z];H===void 0&&(H=M.clone(),V[z]=H,R.addEventListener("dispose",L)),M=H}if(M.visible=R.visible,M.wireframe=R.wireframe,E===yn?M.side=R.shadowSide!==null?R.shadowSide:R.side:M.side=R.shadowSide!==null?R.shadowSide:u[R.side],M.alphaMap=R.alphaMap,M.alphaTest=R.alphaTest,M.map=R.map,M.clipShadows=R.clipShadows,M.clippingPlanes=R.clippingPlanes,M.clipIntersection=R.clipIntersection,M.displacementMap=R.displacementMap,M.displacementScale=R.displacementScale,M.displacementBias=R.displacementBias,M.wireframeLinewidth=R.wireframeLinewidth,M.linewidth=R.linewidth,U.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let X=i.properties.get(M);X.light=U}return M}function _(A,R,U,E,M){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&M===yn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,A.matrixWorld);let z=t.update(A),V=A.material;if(Array.isArray(V)){let H=z.groups;for(let G=0,et=H.length;G<et;G++){let k=H[G],nt=V[k.materialIndex];if(nt&&nt.visible){let at=x(A,nt,E,M);A.onBeforeShadow(i,A,R,U,z,at,k),i.renderBufferDirect(U,null,z,at,A,k),A.onAfterShadow(i,A,R,U,z,at,k)}}}else if(V.visible){let H=x(A,V,E,M);A.onBeforeShadow(i,A,R,U,z,H,null),i.renderBufferDirect(U,null,z,H,A,null),A.onAfterShadow(i,A,R,U,z,H,null)}}let X=A.children;for(let z=0,V=X.length;z<V;z++)_(X[z],R,U,E,M)}function L(A){A.target.removeEventListener("dispose",L);for(let U in c){let E=c[U],M=A.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}var Nm={[mo]:go,[_o]:yo,[xo]:Mo,[Ui]:vo,[go]:mo,[yo]:_o,[Mo]:xo,[vo]:Ui};function Fm(i,t){function e(){let D=!1,_t=new ae,Y=null,tt=new ae(0,0,0,0);return{setMask:function(O){Y!==O&&!D&&(i.colorMask(O,O,O,O),Y=O)},setLocked:function(O){D=O},setClear:function(O,P,q,Rt,wt){wt===!0&&(O*=Rt,P*=Rt,q*=Rt),_t.set(O,P,q,Rt),tt.equals(_t)===!1&&(i.clearColor(O,P,q,Rt),tt.copy(_t))},reset:function(){D=!1,Y=null,tt.set(-1,0,0,0)}}}function n(){let D=!1,_t=!1,Y=null,tt=null,O=null;return{setReversed:function(P){if(_t!==P){let q=t.get("EXT_clip_control");_t?q.clipControlEXT(q.LOWER_LEFT_EXT,q.ZERO_TO_ONE_EXT):q.clipControlEXT(q.LOWER_LEFT_EXT,q.NEGATIVE_ONE_TO_ONE_EXT);let Rt=O;O=null,this.setClear(Rt)}_t=P},getReversed:function(){return _t},setTest:function(P){P?ht(i.DEPTH_TEST):Lt(i.DEPTH_TEST)},setMask:function(P){Y!==P&&!D&&(i.depthMask(P),Y=P)},setFunc:function(P){if(_t&&(P=Nm[P]),tt!==P){switch(P){case mo:i.depthFunc(i.NEVER);break;case go:i.depthFunc(i.ALWAYS);break;case _o:i.depthFunc(i.LESS);break;case Ui:i.depthFunc(i.LEQUAL);break;case xo:i.depthFunc(i.EQUAL);break;case vo:i.depthFunc(i.GEQUAL);break;case yo:i.depthFunc(i.GREATER);break;case Mo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}tt=P}},setLocked:function(P){D=P},setClear:function(P){O!==P&&(_t&&(P=1-P),i.clearDepth(P),O=P)},reset:function(){D=!1,Y=null,tt=null,O=null,_t=!1}}}function s(){let D=!1,_t=null,Y=null,tt=null,O=null,P=null,q=null,Rt=null,wt=null;return{setTest:function(ut){D||(ut?ht(i.STENCIL_TEST):Lt(i.STENCIL_TEST))},setMask:function(ut){_t!==ut&&!D&&(i.stencilMask(ut),_t=ut)},setFunc:function(ut,Xt,re){(Y!==ut||tt!==Xt||O!==re)&&(i.stencilFunc(ut,Xt,re),Y=ut,tt=Xt,O=re)},setOp:function(ut,Xt,re){(P!==ut||q!==Xt||Rt!==re)&&(i.stencilOp(ut,Xt,re),P=ut,q=Xt,Rt=re)},setLocked:function(ut){D=ut},setClear:function(ut){wt!==ut&&(i.clearStencil(ut),wt=ut)},reset:function(){D=!1,_t=null,Y=null,tt=null,O=null,P=null,q=null,Rt=null,wt=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,p=[],g=null,v=!1,m=null,f=null,b=null,x=null,_=null,L=null,A=null,R=new Bt(0,0,0),U=0,E=!1,M=null,I=null,X=null,z=null,V=null,H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,et=0,k=i.getParameter(i.VERSION);k.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(k)[1]),G=et>=1):k.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),G=et>=2);let nt=null,at={},dt=i.getParameter(i.SCISSOR_BOX),lt=i.getParameter(i.VIEWPORT),Dt=new ae().fromArray(dt),K=new ae().fromArray(lt);function rt(D,_t,Y,tt){let O=new Uint8Array(4),P=i.createTexture();i.bindTexture(D,P),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let q=0;q<Y;q++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(_t,0,i.RGBA,1,1,tt,0,i.RGBA,i.UNSIGNED_BYTE,O):i.texImage2D(_t+q,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,O);return P}let St={};St[i.TEXTURE_2D]=rt(i.TEXTURE_2D,i.TEXTURE_2D,1),St[i.TEXTURE_CUBE_MAP]=rt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),St[i.TEXTURE_2D_ARRAY]=rt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),St[i.TEXTURE_3D]=rt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ht(i.DEPTH_TEST),a.setFunc(Ui),it(!1),yt(ja),ht(i.CULL_FACE),w(Hn);function ht(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function Lt(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function zt(D,_t){return u[D]!==_t?(i.bindFramebuffer(D,_t),u[D]=_t,D===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=_t),D===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=_t),!0):!1}function Nt(D,_t){let Y=p,tt=!1;if(D){Y=d.get(_t),Y===void 0&&(Y=[],d.set(_t,Y));let O=D.textures;if(Y.length!==O.length||Y[0]!==i.COLOR_ATTACHMENT0){for(let P=0,q=O.length;P<q;P++)Y[P]=i.COLOR_ATTACHMENT0+P;Y.length=O.length,tt=!0}}else Y[0]!==i.BACK&&(Y[0]=i.BACK,tt=!0);tt&&i.drawBuffers(Y)}function Jt(D){return g!==D?(i.useProgram(D),g=D,!0):!1}let j={[jn]:i.FUNC_ADD,[Zl]:i.FUNC_SUBTRACT,[Kl]:i.FUNC_REVERSE_SUBTRACT};j[Ql]=i.MIN,j[jl]=i.MAX;let ot={[th]:i.ZERO,[eh]:i.ONE,[nh]:i.SRC_COLOR,[fo]:i.SRC_ALPHA,[ch]:i.SRC_ALPHA_SATURATE,[oh]:i.DST_COLOR,[sh]:i.DST_ALPHA,[ih]:i.ONE_MINUS_SRC_COLOR,[po]:i.ONE_MINUS_SRC_ALPHA,[ah]:i.ONE_MINUS_DST_COLOR,[rh]:i.ONE_MINUS_DST_ALPHA,[lh]:i.CONSTANT_COLOR,[hh]:i.ONE_MINUS_CONSTANT_COLOR,[uh]:i.CONSTANT_ALPHA,[dh]:i.ONE_MINUS_CONSTANT_ALPHA};function w(D,_t,Y,tt,O,P,q,Rt,wt,ut){if(D===Hn){v===!0&&(Lt(i.BLEND),v=!1);return}if(v===!1&&(ht(i.BLEND),v=!0),D!==$l){if(D!==m||ut!==E){if((f!==jn||_!==jn)&&(i.blendEquation(i.FUNC_ADD),f=jn,_=jn),ut)switch(D){case Ai:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Tn:i.blendFunc(i.ONE,i.ONE);break;case tc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ec:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Ai:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Tn:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case tc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ec:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}b=null,x=null,L=null,A=null,R.set(0,0,0),U=0,m=D,E=ut}return}O=O||_t,P=P||Y,q=q||tt,(_t!==f||O!==_)&&(i.blendEquationSeparate(j[_t],j[O]),f=_t,_=O),(Y!==b||tt!==x||P!==L||q!==A)&&(i.blendFuncSeparate(ot[Y],ot[tt],ot[P],ot[q]),b=Y,x=tt,L=P,A=q),(Rt.equals(R)===!1||wt!==U)&&(i.blendColor(Rt.r,Rt.g,Rt.b,wt),R.copy(Rt),U=wt),m=D,E=!1}function At(D,_t){D.side===Ke?Lt(i.CULL_FACE):ht(i.CULL_FACE);let Y=D.side===Fe;_t&&(Y=!Y),it(Y),D.blending===Ai&&D.transparent===!1?w(Hn):w(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let tt=D.stencilWrite;o.setTest(tt),tt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Ft(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ht(i.SAMPLE_ALPHA_TO_COVERAGE):Lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function it(D){M!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),M=D)}function yt(D){D!==Yl?(ht(i.CULL_FACE),D!==I&&(D===ja?i.cullFace(i.BACK):D===ql?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Lt(i.CULL_FACE),I=D}function ft(D){D!==X&&(G&&i.lineWidth(D),X=D)}function Ft(D,_t,Y){D?(ht(i.POLYGON_OFFSET_FILL),(z!==_t||V!==Y)&&(i.polygonOffset(_t,Y),z=_t,V=Y)):Lt(i.POLYGON_OFFSET_FILL)}function Mt(D){D?ht(i.SCISSOR_TEST):Lt(i.SCISSOR_TEST)}function T(D){D===void 0&&(D=i.TEXTURE0+H-1),nt!==D&&(i.activeTexture(D),nt=D)}function y(D,_t,Y){Y===void 0&&(nt===null?Y=i.TEXTURE0+H-1:Y=nt);let tt=at[Y];tt===void 0&&(tt={type:void 0,texture:void 0},at[Y]=tt),(tt.type!==D||tt.texture!==_t)&&(nt!==Y&&(i.activeTexture(Y),nt=Y),i.bindTexture(D,_t||St[D]),tt.type=D,tt.texture=_t)}function B(){let D=at[nt];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Q(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function bt(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function mt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function vt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function qt(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function st(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Et(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ot(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ht(D){Dt.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Dt.copy(D))}function Tt(D){K.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),K.copy(D))}function $t(D,_t){let Y=c.get(_t);Y===void 0&&(Y=new WeakMap,c.set(_t,Y));let tt=Y.get(D);tt===void 0&&(tt=i.getUniformBlockIndex(_t,D.name),Y.set(D,tt))}function kt(D,_t){let tt=c.get(_t).get(D);l.get(_t)!==tt&&(i.uniformBlockBinding(_t,tt,D.__bindingPointIndex),l.set(_t,tt))}function se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},nt=null,at={},u={},d=new WeakMap,p=[],g=null,v=!1,m=null,f=null,b=null,x=null,_=null,L=null,A=null,R=new Bt(0,0,0),U=0,E=!1,M=null,I=null,X=null,z=null,V=null,Dt.set(0,0,i.canvas.width,i.canvas.height),K.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ht,disable:Lt,bindFramebuffer:zt,drawBuffers:Nt,useProgram:Jt,setBlending:w,setMaterial:At,setFlipSided:it,setCullFace:yt,setLineWidth:ft,setPolygonOffset:Ft,setScissorTest:Mt,activeTexture:T,bindTexture:y,unbindTexture:B,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:Et,texImage3D:Ot,updateUBOMapping:$t,uniformBlockBinding:kt,texStorage2D:qt,texStorage3D:st,texSubImage2D:$,texSubImage3D:bt,compressedTexSubImage2D:mt,compressedTexSubImage3D:vt,scissor:Ht,viewport:Tt,reset:se}}function Qc(i,t,e,n){let s=Om(n);switch(e){case pl:return i*t;case gl:return i*t;case _l:return i*t*2;case xl:return i*t/s.components*s.byteLength;case Va:return i*t/s.components*s.byteLength;case vl:return i*t*2/s.components*s.byteLength;case Ga:return i*t*2/s.components*s.byteLength;case ml:return i*t*3/s.components*s.byteLength;case rn:return i*t*4/s.components*s.byteLength;case Wa:return i*t*4/s.components*s.byteLength;case qs:case $s:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Zs:case Ks:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ro:case Co:return Math.max(i,16)*Math.max(t,8)/4;case wo:case Ao:return Math.max(i,8)*Math.max(t,8)/2;case Io:case Po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Uo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Do:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case No:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Oo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Bo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case zo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ho:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ko:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Vo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Go:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Wo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Jo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Xo:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Qs:case Yo:case qo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case yl:case $o:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Zo:case Ko:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Om(i){switch(i){case wn:case ul:return{byteLength:1,components:1};case os:case dl:case vs:return{byteLength:2,components:1};case Ha:case ka:return{byteLength:2,components:4};case si:case za:case Sn:return{byteLength:4,components:1};case fl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Bm(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new pt,h=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,y){return p?new OffscreenCanvas(T,y):er("canvas")}function v(T,y,B){let Z=1,Q=Mt(T);if((Q.width>B||Q.height>B)&&(Z=B/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let $=Math.floor(Z*Q.width),bt=Math.floor(Z*Q.height);u===void 0&&(u=g($,bt));let mt=y?g($,bt):u;return mt.width=$,mt.height=bt,mt.getContext("2d").drawImage(T,0,0,$,bt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+$+"x"+bt+")."),mt}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),T;return T}function m(T){return T.generateMipmaps}function f(T){i.generateMipmap(T)}function b(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(T,y,B,Z,Q=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let $=y;if(y===i.RED&&(B===i.FLOAT&&($=i.R32F),B===i.HALF_FLOAT&&($=i.R16F),B===i.UNSIGNED_BYTE&&($=i.R8)),y===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&($=i.R8UI),B===i.UNSIGNED_SHORT&&($=i.R16UI),B===i.UNSIGNED_INT&&($=i.R32UI),B===i.BYTE&&($=i.R8I),B===i.SHORT&&($=i.R16I),B===i.INT&&($=i.R32I)),y===i.RG&&(B===i.FLOAT&&($=i.RG32F),B===i.HALF_FLOAT&&($=i.RG16F),B===i.UNSIGNED_BYTE&&($=i.RG8)),y===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&($=i.RG8UI),B===i.UNSIGNED_SHORT&&($=i.RG16UI),B===i.UNSIGNED_INT&&($=i.RG32UI),B===i.BYTE&&($=i.RG8I),B===i.SHORT&&($=i.RG16I),B===i.INT&&($=i.RG32I)),y===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&($=i.RGB8UI),B===i.UNSIGNED_SHORT&&($=i.RGB16UI),B===i.UNSIGNED_INT&&($=i.RGB32UI),B===i.BYTE&&($=i.RGB8I),B===i.SHORT&&($=i.RGB16I),B===i.INT&&($=i.RGB32I)),y===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&($=i.RGBA8UI),B===i.UNSIGNED_SHORT&&($=i.RGBA16UI),B===i.UNSIGNED_INT&&($=i.RGBA32UI),B===i.BYTE&&($=i.RGBA8I),B===i.SHORT&&($=i.RGBA16I),B===i.INT&&($=i.RGBA32I)),y===i.RGB&&B===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),y===i.RGBA){let bt=Q?Rr:jt.getTransfer(Z);B===i.FLOAT&&($=i.RGBA32F),B===i.HALF_FLOAT&&($=i.RGBA16F),B===i.UNSIGNED_BYTE&&($=bt===oe?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(T,y){let B;return T?y===null||y===si||y===Ni?B=i.DEPTH24_STENCIL8:y===Sn?B=i.DEPTH32F_STENCIL8:y===os&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===si||y===Ni?B=i.DEPTH_COMPONENT24:y===Sn?B=i.DEPTH_COMPONENT32F:y===os&&(B=i.DEPTH_COMPONENT16),B}function L(T,y){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==on&&T.minFilter!==un?Math.log2(Math.max(y.width,y.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?y.mipmaps.length:1}function A(T){let y=T.target;y.removeEventListener("dispose",A),U(y),y.isVideoTexture&&h.delete(y)}function R(T){let y=T.target;y.removeEventListener("dispose",R),M(y)}function U(T){let y=n.get(T);if(y.__webglInit===void 0)return;let B=T.source,Z=d.get(B);if(Z){let Q=Z[y.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&E(T),Object.keys(Z).length===0&&d.delete(B)}n.remove(T)}function E(T){let y=n.get(T);i.deleteTexture(y.__webglTexture);let B=T.source,Z=d.get(B);delete Z[y.__cacheKey],a.memory.textures--}function M(T){let y=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(y.__webglFramebuffer[Z]))for(let Q=0;Q<y.__webglFramebuffer[Z].length;Q++)i.deleteFramebuffer(y.__webglFramebuffer[Z][Q]);else i.deleteFramebuffer(y.__webglFramebuffer[Z]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[Z])}else{if(Array.isArray(y.__webglFramebuffer))for(let Z=0;Z<y.__webglFramebuffer.length;Z++)i.deleteFramebuffer(y.__webglFramebuffer[Z]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Z=0;Z<y.__webglColorRenderbuffer.length;Z++)y.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[Z]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let B=T.textures;for(let Z=0,Q=B.length;Z<Q;Z++){let $=n.get(B[Z]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(B[Z])}n.remove(T)}let I=0;function X(){I=0}function z(){let T=I;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),I+=1,T}function V(T){let y=[];return y.push(T.wrapS),y.push(T.wrapT),y.push(T.wrapR||0),y.push(T.magFilter),y.push(T.minFilter),y.push(T.anisotropy),y.push(T.internalFormat),y.push(T.format),y.push(T.type),y.push(T.generateMipmaps),y.push(T.premultiplyAlpha),y.push(T.flipY),y.push(T.unpackAlignment),y.push(T.colorSpace),y.join()}function H(T,y){let B=n.get(T);if(T.isVideoTexture&&ft(T),T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){let Z=T.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(B,T,y);return}}e.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+y)}function G(T,y){let B=n.get(T);if(T.version>0&&B.__version!==T.version){K(B,T,y);return}e.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+y)}function et(T,y){let B=n.get(T);if(T.version>0&&B.__version!==T.version){K(B,T,y);return}e.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+y)}function k(T,y){let B=n.get(T);if(T.version>0&&B.__version!==T.version){rt(B,T,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+y)}let nt={[Eo]:i.REPEAT,[ni]:i.CLAMP_TO_EDGE,[To]:i.MIRRORED_REPEAT},at={[on]:i.NEAREST,[Mh]:i.NEAREST_MIPMAP_NEAREST,[Ms]:i.NEAREST_MIPMAP_LINEAR,[un]:i.LINEAR,[Lr]:i.LINEAR_MIPMAP_NEAREST,[ii]:i.LINEAR_MIPMAP_LINEAR},dt={[Th]:i.NEVER,[Ph]:i.ALWAYS,[wh]:i.LESS,[Sl]:i.LEQUAL,[Rh]:i.EQUAL,[Ih]:i.GEQUAL,[Ah]:i.GREATER,[Ch]:i.NOTEQUAL};function lt(T,y){if(y.type===Sn&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===un||y.magFilter===Lr||y.magFilter===Ms||y.magFilter===ii||y.minFilter===un||y.minFilter===Lr||y.minFilter===Ms||y.minFilter===ii)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,nt[y.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,nt[y.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,nt[y.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,at[y.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,at[y.minFilter]),y.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,dt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===on||y.minFilter!==Ms&&y.minFilter!==ii||y.type===Sn&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");i.texParameterf(T,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function Dt(T,y){let B=!1;T.__webglInit===void 0&&(T.__webglInit=!0,y.addEventListener("dispose",A));let Z=y.source,Q=d.get(Z);Q===void 0&&(Q={},d.set(Z,Q));let $=V(y);if($!==T.__cacheKey){Q[$]===void 0&&(Q[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Q[$].usedTimes++;let bt=Q[T.__cacheKey];bt!==void 0&&(Q[T.__cacheKey].usedTimes--,bt.usedTimes===0&&E(y)),T.__cacheKey=$,T.__webglTexture=Q[$].texture}return B}function K(T,y,B){let Z=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Z=i.TEXTURE_3D);let Q=Dt(T,y),$=y.source;e.bindTexture(Z,T.__webglTexture,i.TEXTURE0+B);let bt=n.get($);if($.version!==bt.__version||Q===!0){e.activeTexture(i.TEXTURE0+B);let mt=jt.getPrimaries(jt.workingColorSpace),vt=y.colorSpace===Bn?null:jt.getPrimaries(y.colorSpace),qt=y.colorSpace===Bn||mt===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,qt);let st=v(y.image,!1,s.maxTextureSize);st=Ft(y,st);let Et=r.convert(y.format,y.colorSpace),Ot=r.convert(y.type),Ht=x(y.internalFormat,Et,Ot,y.colorSpace,y.isVideoTexture);lt(Z,y);let Tt,$t=y.mipmaps,kt=y.isVideoTexture!==!0,se=bt.__version===void 0||Q===!0,D=$.dataReady,_t=L(y,st);if(y.isDepthTexture)Ht=_(y.format===Fi,y.type),se&&(kt?e.texStorage2D(i.TEXTURE_2D,1,Ht,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,Ht,st.width,st.height,0,Et,Ot,null));else if(y.isDataTexture)if($t.length>0){kt&&se&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,$t[0].width,$t[0].height);for(let Y=0,tt=$t.length;Y<tt;Y++)Tt=$t[Y],kt?D&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Et,Ot,Tt.data):e.texImage2D(i.TEXTURE_2D,Y,Ht,Tt.width,Tt.height,0,Et,Ot,Tt.data);y.generateMipmaps=!1}else kt?(se&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,st.width,st.height),D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,st.width,st.height,Et,Ot,st.data)):e.texImage2D(i.TEXTURE_2D,0,Ht,st.width,st.height,0,Et,Ot,st.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){kt&&se&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ht,$t[0].width,$t[0].height,st.depth);for(let Y=0,tt=$t.length;Y<tt;Y++)if(Tt=$t[Y],y.format!==rn)if(Et!==null)if(kt){if(D)if(y.layerUpdates.size>0){let O=Qc(Tt.width,Tt.height,y.format,y.type);for(let P of y.layerUpdates){let q=Tt.data.subarray(P*O/Tt.data.BYTES_PER_ELEMENT,(P+1)*O/Tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,P,Tt.width,Tt.height,1,Et,q)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,Tt.width,Tt.height,st.depth,Et,Tt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Y,Ht,Tt.width,Tt.height,st.depth,0,Tt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?D&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,Tt.width,Tt.height,st.depth,Et,Ot,Tt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Y,Ht,Tt.width,Tt.height,st.depth,0,Et,Ot,Tt.data)}else{kt&&se&&e.texStorage2D(i.TEXTURE_2D,_t,Ht,$t[0].width,$t[0].height);for(let Y=0,tt=$t.length;Y<tt;Y++)Tt=$t[Y],y.format!==rn?Et!==null?kt?D&&e.compressedTexSubImage2D(i.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Et,Tt.data):e.compressedTexImage2D(i.TEXTURE_2D,Y,Ht,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?D&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,Tt.width,Tt.height,Et,Ot,Tt.data):e.texImage2D(i.TEXTURE_2D,Y,Ht,Tt.width,Tt.height,0,Et,Ot,Tt.data)}else if(y.isDataArrayTexture)if(kt){if(se&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ht,st.width,st.height,st.depth),D)if(y.layerUpdates.size>0){let Y=Qc(st.width,st.height,y.format,y.type);for(let tt of y.layerUpdates){let O=st.data.subarray(tt*Y/st.data.BYTES_PER_ELEMENT,(tt+1)*Y/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,tt,st.width,st.height,1,Et,Ot,O)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,Et,Ot,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ht,st.width,st.height,st.depth,0,Et,Ot,st.data);else if(y.isData3DTexture)kt?(se&&e.texStorage3D(i.TEXTURE_3D,_t,Ht,st.width,st.height,st.depth),D&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,Et,Ot,st.data)):e.texImage3D(i.TEXTURE_3D,0,Ht,st.width,st.height,st.depth,0,Et,Ot,st.data);else if(y.isFramebufferTexture){if(se)if(kt)e.texStorage2D(i.TEXTURE_2D,_t,Ht,st.width,st.height);else{let Y=st.width,tt=st.height;for(let O=0;O<_t;O++)e.texImage2D(i.TEXTURE_2D,O,Ht,Y,tt,0,Et,Ot,null),Y>>=1,tt>>=1}}else if($t.length>0){if(kt&&se){let Y=Mt($t[0]);e.texStorage2D(i.TEXTURE_2D,_t,Ht,Y.width,Y.height)}for(let Y=0,tt=$t.length;Y<tt;Y++)Tt=$t[Y],kt?D&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,Et,Ot,Tt):e.texImage2D(i.TEXTURE_2D,Y,Ht,Et,Ot,Tt);y.generateMipmaps=!1}else if(kt){if(se){let Y=Mt(st);e.texStorage2D(i.TEXTURE_2D,_t,Ht,Y.width,Y.height)}D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Et,Ot,st)}else e.texImage2D(i.TEXTURE_2D,0,Ht,Et,Ot,st);m(y)&&f(Z),bt.__version=$.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function rt(T,y,B){if(y.image.length!==6)return;let Z=Dt(T,y),Q=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+B);let $=n.get(Q);if(Q.version!==$.__version||Z===!0){e.activeTexture(i.TEXTURE0+B);let bt=jt.getPrimaries(jt.workingColorSpace),mt=y.colorSpace===Bn?null:jt.getPrimaries(y.colorSpace),vt=y.colorSpace===Bn||bt===mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);let qt=y.isCompressedTexture||y.image[0].isCompressedTexture,st=y.image[0]&&y.image[0].isDataTexture,Et=[];for(let tt=0;tt<6;tt++)!qt&&!st?Et[tt]=v(y.image[tt],!0,s.maxCubemapSize):Et[tt]=st?y.image[tt].image:y.image[tt],Et[tt]=Ft(y,Et[tt]);let Ot=Et[0],Ht=r.convert(y.format,y.colorSpace),Tt=r.convert(y.type),$t=x(y.internalFormat,Ht,Tt,y.colorSpace),kt=y.isVideoTexture!==!0,se=$.__version===void 0||Z===!0,D=Q.dataReady,_t=L(y,Ot);lt(i.TEXTURE_CUBE_MAP,y);let Y;if(qt){kt&&se&&e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,$t,Ot.width,Ot.height);for(let tt=0;tt<6;tt++){Y=Et[tt].mipmaps;for(let O=0;O<Y.length;O++){let P=Y[O];y.format!==rn?Ht!==null?kt?D&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O,0,0,P.width,P.height,Ht,P.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O,$t,P.width,P.height,0,P.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):kt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O,0,0,P.width,P.height,Ht,Tt,P.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O,$t,P.width,P.height,0,Ht,Tt,P.data)}}}else{if(Y=y.mipmaps,kt&&se){Y.length>0&&_t++;let tt=Mt(Et[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,$t,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(st){kt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Et[tt].width,Et[tt].height,Ht,Tt,Et[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,$t,Et[tt].width,Et[tt].height,0,Ht,Tt,Et[tt].data);for(let O=0;O<Y.length;O++){let q=Y[O].image[tt].image;kt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O+1,0,0,q.width,q.height,Ht,Tt,q.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O+1,$t,q.width,q.height,0,Ht,Tt,q.data)}}else{kt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Ht,Tt,Et[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,$t,Ht,Tt,Et[tt]);for(let O=0;O<Y.length;O++){let P=Y[O];kt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O+1,0,0,Ht,Tt,P.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,O+1,$t,Ht,Tt,P.image[tt])}}}m(y)&&f(i.TEXTURE_CUBE_MAP),$.__version=Q.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function St(T,y,B,Z,Q,$){let bt=r.convert(B.format,B.colorSpace),mt=r.convert(B.type),vt=x(B.internalFormat,bt,mt,B.colorSpace),qt=n.get(y),st=n.get(B);if(st.__renderTarget=y,!qt.__hasExternalTextures){let Et=Math.max(1,y.width>>$),Ot=Math.max(1,y.height>>$);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,$,vt,Et,Ot,y.depth,0,bt,mt,null):e.texImage2D(Q,$,vt,Et,Ot,0,bt,mt,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),yt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,Q,st.__webglTexture,0,it(y)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,Q,st.__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ht(T,y,B){if(i.bindRenderbuffer(i.RENDERBUFFER,T),y.depthBuffer){let Z=y.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,$=_(y.stencilBuffer,Q),bt=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,mt=it(y);yt(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,mt,$,y.width,y.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,mt,$,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,$,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,bt,i.RENDERBUFFER,T)}else{let Z=y.textures;for(let Q=0;Q<Z.length;Q++){let $=Z[Q],bt=r.convert($.format,$.colorSpace),mt=r.convert($.type),vt=x($.internalFormat,bt,mt,$.colorSpace),qt=it(y);B&&yt(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,qt,vt,y.width,y.height):yt(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,qt,vt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,vt,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(T,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Z=n.get(y.depthTexture);Z.__renderTarget=y,(!Z.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),H(y.depthTexture,0);let Q=Z.__webglTexture,$=it(y);if(y.depthTexture.format===Ci)yt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(y.depthTexture.format===Fi)yt(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function zt(T){let y=n.get(T),B=T.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==T.depthTexture){let Z=T.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Z){let Q=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),y.__depthDisposeCallback=Q}y.__boundDepthTexture=Z}if(T.depthTexture&&!y.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");Lt(y.__webglFramebuffer,T)}else if(B){y.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[Z]),y.__webglDepthbuffer[Z]===void 0)y.__webglDepthbuffer[Z]=i.createRenderbuffer(),ht(y.__webglDepthbuffer[Z],T,!1);else{let Q=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=y.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,$)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),ht(y.__webglDepthbuffer,T,!1);else{let Z=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,Q)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Nt(T,y,B){let Z=n.get(T);y!==void 0&&St(Z.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&zt(T)}function Jt(T){let y=T.texture,B=n.get(T),Z=n.get(y);T.addEventListener("dispose",R);let Q=T.textures,$=T.isWebGLCubeRenderTarget===!0,bt=Q.length>1;if(bt||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=y.version,a.memory.textures++),$){B.__webglFramebuffer=[];for(let mt=0;mt<6;mt++)if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer[mt]=[];for(let vt=0;vt<y.mipmaps.length;vt++)B.__webglFramebuffer[mt][vt]=i.createFramebuffer()}else B.__webglFramebuffer[mt]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer=[];for(let mt=0;mt<y.mipmaps.length;mt++)B.__webglFramebuffer[mt]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(bt)for(let mt=0,vt=Q.length;mt<vt;mt++){let qt=n.get(Q[mt]);qt.__webglTexture===void 0&&(qt.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&yt(T)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let mt=0;mt<Q.length;mt++){let vt=Q[mt];B.__webglColorRenderbuffer[mt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[mt]);let qt=r.convert(vt.format,vt.colorSpace),st=r.convert(vt.type),Et=x(vt.internalFormat,qt,st,vt.colorSpace,T.isXRRenderTarget===!0),Ot=it(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ot,Et,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,B.__webglColorRenderbuffer[mt])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),ht(B.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),lt(i.TEXTURE_CUBE_MAP,y);for(let mt=0;mt<6;mt++)if(y.mipmaps&&y.mipmaps.length>0)for(let vt=0;vt<y.mipmaps.length;vt++)St(B.__webglFramebuffer[mt][vt],T,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+mt,vt);else St(B.__webglFramebuffer[mt],T,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0);m(y)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(bt){for(let mt=0,vt=Q.length;mt<vt;mt++){let qt=Q[mt],st=n.get(qt);e.bindTexture(i.TEXTURE_2D,st.__webglTexture),lt(i.TEXTURE_2D,qt),St(B.__webglFramebuffer,T,qt,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,0),m(qt)&&f(i.TEXTURE_2D)}e.unbindTexture()}else{let mt=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(mt=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(mt,Z.__webglTexture),lt(mt,y),y.mipmaps&&y.mipmaps.length>0)for(let vt=0;vt<y.mipmaps.length;vt++)St(B.__webglFramebuffer[vt],T,y,i.COLOR_ATTACHMENT0,mt,vt);else St(B.__webglFramebuffer,T,y,i.COLOR_ATTACHMENT0,mt,0);m(y)&&f(mt),e.unbindTexture()}T.depthBuffer&&zt(T)}function j(T){let y=T.textures;for(let B=0,Z=y.length;B<Z;B++){let Q=y[B];if(m(Q)){let $=b(T),bt=n.get(Q).__webglTexture;e.bindTexture($,bt),f($),e.unbindTexture()}}}let ot=[],w=[];function At(T){if(T.samples>0){if(yt(T)===!1){let y=T.textures,B=T.width,Z=T.height,Q=i.COLOR_BUFFER_BIT,$=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,bt=n.get(T),mt=y.length>1;if(mt)for(let vt=0;vt<y.length;vt++)e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,bt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let vt=0;vt<y.length;vt++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),mt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,bt.__webglColorRenderbuffer[vt]);let qt=n.get(y[vt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,qt,0)}i.blitFramebuffer(0,0,B,Z,0,0,B,Z,Q,i.NEAREST),l===!0&&(ot.length=0,w.length=0,ot.push(i.COLOR_ATTACHMENT0+vt),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ot.push($),w.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,w)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ot))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),mt)for(let vt=0;vt<y.length;vt++){e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,bt.__webglColorRenderbuffer[vt]);let qt=n.get(y[vt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,qt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){let y=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function it(T){return Math.min(s.maxSamples,T.samples)}function yt(T){let y=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function ft(T){let y=a.render.frame;h.get(T)!==y&&(h.set(T,y),T.update())}function Ft(T,y){let B=T.colorSpace,Z=T.format,Q=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||B!==Gi&&B!==Bn&&(jt.getTransfer(B)===oe?(Z!==rn||Q!==wn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),y}function Mt(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=X,this.setTexture2D=H,this.setTexture2DArray=G,this.setTexture3D=et,this.setTextureCube=k,this.rebindTextures=Nt,this.setupRenderTarget=Jt,this.updateRenderTargetMipmap=j,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=St,this.useMultisampledRTT=yt}function zm(i,t){function e(n,s=Bn){let r,a=jt.getTransfer(s);if(n===wn)return i.UNSIGNED_BYTE;if(n===Ha)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ka)return i.UNSIGNED_SHORT_5_5_5_1;if(n===fl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ul)return i.BYTE;if(n===dl)return i.SHORT;if(n===os)return i.UNSIGNED_SHORT;if(n===za)return i.INT;if(n===si)return i.UNSIGNED_INT;if(n===Sn)return i.FLOAT;if(n===vs)return i.HALF_FLOAT;if(n===pl)return i.ALPHA;if(n===ml)return i.RGB;if(n===rn)return i.RGBA;if(n===gl)return i.LUMINANCE;if(n===_l)return i.LUMINANCE_ALPHA;if(n===Ci)return i.DEPTH_COMPONENT;if(n===Fi)return i.DEPTH_STENCIL;if(n===xl)return i.RED;if(n===Va)return i.RED_INTEGER;if(n===vl)return i.RG;if(n===Ga)return i.RG_INTEGER;if(n===Wa)return i.RGBA_INTEGER;if(n===qs||n===$s||n===Zs||n===Ks)if(a===oe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===qs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===$s)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Zs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ks)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===qs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===$s)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Zs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ks)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===wo||n===Ro||n===Ao||n===Co)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===wo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ro)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ao)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Co)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Io||n===Po||n===Uo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Io||n===Po)return a===oe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Uo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Lo||n===Do||n===No||n===Fo||n===Oo||n===Bo||n===zo||n===Ho||n===ko||n===Vo||n===Go||n===Wo||n===Jo||n===Xo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Lo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Do)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===No)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Oo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Bo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===zo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ho)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ko)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Vo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Go)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Jo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Xo)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Qs||n===Yo||n===qo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Qs)return a===oe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Yo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===qo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===yl||n===$o||n===Zo||n===Ko)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Qs)return r.COMPRESSED_RED_RGTC1_EXT;if(n===$o)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Zo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ko)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ni?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var da=class extends Ce{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},zn=class extends Ie{constructor(){super(),this.isGroup=!0,this.type="Group"}},Hm={type:"move"},ns=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),f=this._getHandJoint(c,v);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&d>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Hm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new zn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},km=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Vm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,fa=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new We,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new fn({vertexShader:km,fragmentShader:Vm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new de(new Be(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},pa=class extends Gn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,g=null,v=new fa,m=e.getContextAttributes(),f=null,b=null,x=[],_=[],L=new pt,A=null,R=new Ce;R.viewport=new ae;let U=new Ce;U.viewport=new ae;let E=[R,U],M=new da,I=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let rt=x[K];return rt===void 0&&(rt=new ns,x[K]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(K){let rt=x[K];return rt===void 0&&(rt=new ns,x[K]=rt),rt.getGripSpace()},this.getHand=function(K){let rt=x[K];return rt===void 0&&(rt=new ns,x[K]=rt),rt.getHandSpace()};function z(K){let rt=_.indexOf(K.inputSource);if(rt===-1)return;let St=x[rt];St!==void 0&&(St.update(K.inputSource,K.frame,c||a),St.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",H);for(let K=0;K<x.length;K++){let rt=_[K];rt!==null&&(_[K]=null,x[K].disconnect(rt))}I=null,X=null,v.reset(),t.setRenderTarget(f),p=null,d=null,u=null,s=null,b=null,Dt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(f=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",V),s.addEventListener("inputsourceschange",H),m.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(L),s.renderState.layers===void 0){let rt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,rt),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new Rn(p.framebufferWidth,p.framebufferHeight,{format:rn,type:wn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let rt=null,St=null,ht=null;m.depth&&(ht=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=m.stencil?Fi:Ci,St=m.stencil?Ni:si);let Lt={colorFormat:e.RGBA8,depthFormat:ht,scaleFactor:r};u=new XRWebGLBinding(s,e),d=u.createProjectionLayer(Lt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new Rn(d.textureWidth,d.textureHeight,{format:rn,type:wn,depthTexture:new ur(d.textureWidth,d.textureHeight,St,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Dt.setContext(s),Dt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function H(K){for(let rt=0;rt<K.removed.length;rt++){let St=K.removed[rt],ht=_.indexOf(St);ht>=0&&(_[ht]=null,x[ht].disconnect(St))}for(let rt=0;rt<K.added.length;rt++){let St=K.added[rt],ht=_.indexOf(St);if(ht===-1){for(let zt=0;zt<x.length;zt++)if(zt>=_.length){_.push(St),ht=zt;break}else if(_[zt]===null){_[zt]=St,ht=zt;break}if(ht===-1)break}let Lt=x[ht];Lt&&Lt.connect(St)}}let G=new C,et=new C;function k(K,rt,St){G.setFromMatrixPosition(rt.matrixWorld),et.setFromMatrixPosition(St.matrixWorld);let ht=G.distanceTo(et),Lt=rt.projectionMatrix.elements,zt=St.projectionMatrix.elements,Nt=Lt[14]/(Lt[10]-1),Jt=Lt[14]/(Lt[10]+1),j=(Lt[9]+1)/Lt[5],ot=(Lt[9]-1)/Lt[5],w=(Lt[8]-1)/Lt[0],At=(zt[8]+1)/zt[0],it=Nt*w,yt=Nt*At,ft=ht/(-w+At),Ft=ft*-w;if(rt.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Ft),K.translateZ(ft),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Lt[10]===-1)K.projectionMatrix.copy(rt.projectionMatrix),K.projectionMatrixInverse.copy(rt.projectionMatrixInverse);else{let Mt=Nt+ft,T=Jt+ft,y=it-Ft,B=yt+(ht-Ft),Z=j*Jt/T*Mt,Q=ot*Jt/T*Mt;K.projectionMatrix.makePerspective(y,B,Z,Q,Mt,T),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function nt(K,rt){rt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(rt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let rt=K.near,St=K.far;v.texture!==null&&(v.depthNear>0&&(rt=v.depthNear),v.depthFar>0&&(St=v.depthFar)),M.near=U.near=R.near=rt,M.far=U.far=R.far=St,(I!==M.near||X!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),I=M.near,X=M.far),R.layers.mask=K.layers.mask|2,U.layers.mask=K.layers.mask|4,M.layers.mask=R.layers.mask|U.layers.mask;let ht=K.parent,Lt=M.cameras;nt(M,ht);for(let zt=0;zt<Lt.length;zt++)nt(Lt[zt],ht);Lt.length===2?k(M,R,U):M.projectionMatrix.copy(R.projectionMatrix),at(K,M,ht)};function at(K,rt,St){St===null?K.matrix.copy(rt.matrixWorld):(K.matrix.copy(St.matrixWorld),K.matrix.invert(),K.matrix.multiply(rt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(rt.projectionMatrix),K.projectionMatrixInverse.copy(rt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=as*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let dt=null;function lt(K,rt){if(h=rt.getViewerPose(c||a),g=rt,h!==null){let St=h.views;p!==null&&(t.setRenderTargetFramebuffer(b,p.framebuffer),t.setRenderTarget(b));let ht=!1;St.length!==M.cameras.length&&(M.cameras.length=0,ht=!0);for(let zt=0;zt<St.length;zt++){let Nt=St[zt],Jt=null;if(p!==null)Jt=p.getViewport(Nt);else{let ot=u.getViewSubImage(d,Nt);Jt=ot.viewport,zt===0&&(t.setRenderTargetTextures(b,ot.colorTexture,d.ignoreDepthValues?void 0:ot.depthStencilTexture),t.setRenderTarget(b))}let j=E[zt];j===void 0&&(j=new Ce,j.layers.enable(zt),j.viewport=new ae,E[zt]=j),j.matrix.fromArray(Nt.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(Nt.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),zt===0&&(M.matrix.copy(j.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ht===!0&&M.cameras.push(j)}let Lt=s.enabledFeatures;if(Lt&&Lt.includes("depth-sensing")){let zt=u.getDepthInformation(St[0]);zt&&zt.isValid&&zt.texture&&v.init(t,zt,s.renderState)}}for(let St=0;St<x.length;St++){let ht=_[St],Lt=x[St];ht!==null&&Lt!==void 0&&Lt.update(ht,rt,c||a)}dt&&dt(K,rt),rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:rt}),g=null}let Dt=new wl;Dt.setAnimationLoop(lt),this.setAnimationLoop=function(K){dt=K},this.dispose=function(){}}},Kn=new dn,Gm=new ce;function Wm(i,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Tl(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,b,x,_){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(m,f):f.isMeshToonMaterial?(r(m,f),u(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f)):f.isMeshStandardMaterial?(r(m,f),d(m,f),f.isMeshPhysicalMaterial&&p(m,f,_)):f.isMeshMatcapMaterial?(r(m,f),g(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),v(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?l(m,f,b,x):f.isSpriteMaterial?c(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===Fe&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===Fe&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let b=t.get(f),x=b.envMap,_=b.envMapRotation;x&&(m.envMap.value=x,Kn.copy(_),Kn.x*=-1,Kn.y*=-1,Kn.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Kn.y*=-1,Kn.z*=-1),m.envMapRotation.value.setFromMatrix4(Gm.makeRotationFromEuler(Kn)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function l(m,f,b,x){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*b,m.scale.value=x*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function c(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function u(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function d(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function p(m,f,b){m.ior.value=f.ior,f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Fe&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,f){f.matcap&&(m.matcap.value=f.matcap)}function v(m,f){let b=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Jm(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,x){let _=x.program;n.uniformBlockBinding(b,_)}function c(b,x){let _=s[b.id];_===void 0&&(g(b),_=h(b),s[b.id]=_,b.addEventListener("dispose",m));let L=x.program;n.updateUBOMapping(b,L);let A=t.render.frame;r[b.id]!==A&&(d(b),r[b.id]=A)}function h(b){let x=u();b.__bindingPointIndex=x;let _=i.createBuffer(),L=b.__size,A=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,L,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,_),_}function u(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){let x=s[b.id],_=b.uniforms,L=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let A=0,R=_.length;A<R;A++){let U=Array.isArray(_[A])?_[A]:[_[A]];for(let E=0,M=U.length;E<M;E++){let I=U[E];if(p(I,A,E,L)===!0){let X=I.__offset,z=Array.isArray(I.value)?I.value:[I.value],V=0;for(let H=0;H<z.length;H++){let G=z[H],et=v(G);typeof G=="number"||typeof G=="boolean"?(I.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,X+V,I.__data)):G.isMatrix3?(I.__data[0]=G.elements[0],I.__data[1]=G.elements[1],I.__data[2]=G.elements[2],I.__data[3]=0,I.__data[4]=G.elements[3],I.__data[5]=G.elements[4],I.__data[6]=G.elements[5],I.__data[7]=0,I.__data[8]=G.elements[6],I.__data[9]=G.elements[7],I.__data[10]=G.elements[8],I.__data[11]=0):(G.toArray(I.__data,V),V+=et.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,X,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(b,x,_,L){let A=b.value,R=x+"_"+_;if(L[R]===void 0)return typeof A=="number"||typeof A=="boolean"?L[R]=A:L[R]=A.clone(),!0;{let U=L[R];if(typeof A=="number"||typeof A=="boolean"){if(U!==A)return L[R]=A,!0}else if(U.equals(A)===!1)return U.copy(A),!0}return!1}function g(b){let x=b.uniforms,_=0,L=16;for(let R=0,U=x.length;R<U;R++){let E=Array.isArray(x[R])?x[R]:[x[R]];for(let M=0,I=E.length;M<I;M++){let X=E[M],z=Array.isArray(X.value)?X.value:[X.value];for(let V=0,H=z.length;V<H;V++){let G=z[V],et=v(G),k=_%L,nt=k%et.boundary,at=k+nt;_+=nt,at!==0&&L-at<et.storage&&(_+=L-at),X.__data=new Float32Array(et.storage/Float32Array.BYTES_PER_ELEMENT),X.__offset=_,_+=et.storage}}}let A=_%L;return A>0&&(_+=L-A),b.__size=_,b.__cache={},this}function v(b){let x={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(x.boundary=4,x.storage=4):b.isVector2?(x.boundary=8,x.storage=8):b.isVector3||b.isColor?(x.boundary=16,x.storage=12):b.isVector4?(x.boundary=16,x.storage=16):b.isMatrix3?(x.boundary=48,x.storage=48):b.isMatrix4?(x.boundary=64,x.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),x}function m(b){let x=b.target;x.removeEventListener("dispose",m);let _=a.indexOf(x.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function f(){for(let b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:f}}var dr=class{constructor(t={}){let{canvas:e=qh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),v=new Int32Array(4),m=null,f=null,b=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=xe,this.toneMapping=kn,this.toneMappingExposure=1;let _=this,L=!1,A=0,R=0,U=null,E=-1,M=null,I=new ae,X=new ae,z=null,V=new Bt(0),H=0,G=e.width,et=e.height,k=1,nt=null,at=null,dt=new ae(0,0,G,et),lt=new ae(0,0,G,et),Dt=!1,K=new ls,rt=!1,St=!1,ht=new ce,Lt=new ce,zt=new C,Nt=new ae,Jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},j=!1;function ot(){return U===null?k:1}let w=n;function At(S,N){return e.getContext(S,N)}try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",O,!1),e.addEventListener("webglcontextcreationerror",P,!1),w===null){let N="webgl2";if(w=At(N,S),w===null)throw At(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let it,yt,ft,Ft,Mt,T,y,B,Z,Q,$,bt,mt,vt,qt,st,Et,Ot,Ht,Tt,$t,kt,se,D;function _t(){it=new ap(w),it.init(),kt=new zm(w,it),yt=new ep(w,it,t,kt),ft=new Fm(w,it),yt.reverseDepthBuffer&&d&&ft.buffers.depth.setReversed(!0),Ft=new hp(w),Mt=new bm,T=new Bm(w,it,ft,Mt,yt,kt,Ft),y=new ip(_),B=new op(_),Z=new gu(w),se=new jf(w,Z),Q=new cp(w,Z,Ft,se),$=new dp(w,Q,Z,Ft),Ht=new up(w,yt,T),st=new np(Mt),bt=new Sm(_,y,B,it,yt,se,st),mt=new Wm(_,Mt),vt=new Tm,qt=new Pm(it),Ot=new Qf(_,y,B,ft,$,p,l),Et=new Dm(_,$,yt),D=new Jm(w,Ft,yt,ft),Tt=new tp(w,it,Ft),$t=new lp(w,it,Ft),Ft.programs=bt.programs,_.capabilities=yt,_.extensions=it,_.properties=Mt,_.renderLists=vt,_.shadowMap=Et,_.state=ft,_.info=Ft}_t();let Y=new pa(_,w);this.xr=Y,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){let S=it.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=it.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return k},this.setPixelRatio=function(S){S!==void 0&&(k=S,this.setSize(G,et,!1))},this.getSize=function(S){return S.set(G,et)},this.setSize=function(S,N,W=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=S,et=N,e.width=Math.floor(S*k),e.height=Math.floor(N*k),W===!0&&(e.style.width=S+"px",e.style.height=N+"px"),this.setViewport(0,0,S,N)},this.getDrawingBufferSize=function(S){return S.set(G*k,et*k).floor()},this.setDrawingBufferSize=function(S,N,W){G=S,et=N,k=W,e.width=Math.floor(S*W),e.height=Math.floor(N*W),this.setViewport(0,0,S,N)},this.getCurrentViewport=function(S){return S.copy(I)},this.getViewport=function(S){return S.copy(dt)},this.setViewport=function(S,N,W,J){S.isVector4?dt.set(S.x,S.y,S.z,S.w):dt.set(S,N,W,J),ft.viewport(I.copy(dt).multiplyScalar(k).round())},this.getScissor=function(S){return S.copy(lt)},this.setScissor=function(S,N,W,J){S.isVector4?lt.set(S.x,S.y,S.z,S.w):lt.set(S,N,W,J),ft.scissor(X.copy(lt).multiplyScalar(k).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(S){ft.setScissorTest(Dt=S)},this.setOpaqueSort=function(S){nt=S},this.setTransparentSort=function(S){at=S},this.getClearColor=function(S){return S.copy(Ot.getClearColor())},this.setClearColor=function(){Ot.setClearColor.apply(Ot,arguments)},this.getClearAlpha=function(){return Ot.getClearAlpha()},this.setClearAlpha=function(){Ot.setClearAlpha.apply(Ot,arguments)},this.clear=function(S=!0,N=!0,W=!0){let J=0;if(S){let F=!1;if(U!==null){let ct=U.texture.format;F=ct===Wa||ct===Ga||ct===Va}if(F){let ct=U.texture.type,xt=ct===wn||ct===si||ct===os||ct===Ni||ct===Ha||ct===ka,Ct=Ot.getClearColor(),It=Ot.getClearAlpha(),Vt=Ct.r,Gt=Ct.g,Pt=Ct.b;xt?(g[0]=Vt,g[1]=Gt,g[2]=Pt,g[3]=It,w.clearBufferuiv(w.COLOR,0,g)):(v[0]=Vt,v[1]=Gt,v[2]=Pt,v[3]=It,w.clearBufferiv(w.COLOR,0,v))}else J|=w.COLOR_BUFFER_BIT}N&&(J|=w.DEPTH_BUFFER_BIT),W&&(J|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),w.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",O,!1),e.removeEventListener("webglcontextcreationerror",P,!1),vt.dispose(),qt.dispose(),Mt.dispose(),y.dispose(),B.dispose(),$.dispose(),se.dispose(),D.dispose(),bt.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Kt),Y.removeEventListener("sessionend",Zt),te.stop()};function tt(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function O(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;let S=Ft.autoReset,N=Et.enabled,W=Et.autoUpdate,J=Et.needsUpdate,F=Et.type;_t(),Ft.autoReset=S,Et.enabled=N,Et.autoUpdate=W,Et.needsUpdate=J,Et.type=F}function P(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function q(S){let N=S.target;N.removeEventListener("dispose",q),Rt(N)}function Rt(S){wt(S),Mt.remove(S)}function wt(S){let N=Mt.get(S).programs;N!==void 0&&(N.forEach(function(W){bt.releaseProgram(W)}),S.isShaderMaterial&&bt.releaseShaderCache(S))}this.renderBufferDirect=function(S,N,W,J,F,ct){N===null&&(N=Jt);let xt=F.isMesh&&F.matrixWorld.determinant()<0,Ct=Wl(S,N,W,J,F);ft.setMaterial(J,xt);let It=W.index,Vt=1;if(J.wireframe===!0){if(It=Q.getWireframeAttribute(W),It===void 0)return;Vt=2}let Gt=W.drawRange,Pt=W.attributes.position,ee=Gt.start*Vt,le=(Gt.start+Gt.count)*Vt;ct!==null&&(ee=Math.max(ee,ct.start*Vt),le=Math.min(le,(ct.start+ct.count)*Vt)),It!==null?(ee=Math.max(ee,0),le=Math.min(le,It.count)):Pt!=null&&(ee=Math.max(ee,0),le=Math.min(le,Pt.count));let he=le-ee;if(he<0||he===1/0)return;se.setup(F,J,Ct,W,It);let Ne,ne=Tt;if(It!==null&&(Ne=Z.get(It),ne=$t,ne.setIndex(Ne)),F.isMesh)J.wireframe===!0?(ft.setLineWidth(J.wireframeLinewidth*ot()),ne.setMode(w.LINES)):ne.setMode(w.TRIANGLES);else if(F.isLine){let Ut=J.linewidth;Ut===void 0&&(Ut=1),ft.setLineWidth(Ut*ot()),F.isLineSegments?ne.setMode(w.LINES):F.isLineLoop?ne.setMode(w.LINE_LOOP):ne.setMode(w.LINE_STRIP)}else F.isPoints?ne.setMode(w.POINTS):F.isSprite&&ne.setMode(w.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)ne.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(it.get("WEBGL_multi_draw"))ne.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Ut=F._multiDrawStarts,pn=F._multiDrawCounts,ie=F._multiDrawCount,tn=It?Z.get(It).bytesPerElement:1,hi=Mt.get(J).currentProgram.getUniforms();for(let ke=0;ke<ie;ke++)hi.setValue(w,"_gl_DrawID",ke),ne.render(Ut[ke]/tn,pn[ke])}else if(F.isInstancedMesh)ne.renderInstances(ee,he,F.count);else if(W.isInstancedBufferGeometry){let Ut=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,pn=Math.min(W.instanceCount,Ut);ne.renderInstances(ee,he,pn)}else ne.render(ee,he)};function ut(S,N,W){S.transparent===!0&&S.side===Ke&&S.forceSinglePass===!1?(S.side=Fe,S.needsUpdate=!0,cn(S,N,W),S.side=Vn,S.needsUpdate=!0,cn(S,N,W),S.side=Ke):cn(S,N,W)}this.compile=function(S,N,W=null){W===null&&(W=S),f=qt.get(W),f.init(N),x.push(f),W.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),S!==W&&S.traverseVisible(function(F){F.isLight&&F.layers.test(N.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),f.setupLights();let J=new Set;return S.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let ct=F.material;if(ct)if(Array.isArray(ct))for(let xt=0;xt<ct.length;xt++){let Ct=ct[xt];ut(Ct,W,F),J.add(Ct)}else ut(ct,W,F),J.add(ct)}),x.pop(),f=null,J},this.compileAsync=function(S,N,W=null){let J=this.compile(S,N,W);return new Promise(F=>{function ct(){if(J.forEach(function(xt){Mt.get(xt).currentProgram.isReady()&&J.delete(xt)}),J.size===0){F(S);return}setTimeout(ct,10)}it.get("KHR_parallel_shader_compile")!==null?ct():setTimeout(ct,10)})};let Xt=null;function re(S){Xt&&Xt(S)}function Kt(){te.stop()}function Zt(){te.start()}let te=new wl;te.setAnimationLoop(re),typeof self<"u"&&te.setContext(self),this.setAnimationLoop=function(S){Xt=S,Y.setAnimationLoop(S),S===null?te.stop():te.start()},Y.addEventListener("sessionstart",Kt),Y.addEventListener("sessionend",Zt),this.render=function(S,N){if(N!==void 0&&N.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(N),N=Y.getCamera()),S.isScene===!0&&S.onBeforeRender(_,S,N,U),f=qt.get(S,x.length),f.init(N),x.push(f),Lt.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),K.setFromProjectionMatrix(Lt),St=this.localClippingEnabled,rt=st.init(this.clippingPlanes,St),m=vt.get(S,b.length),m.init(),b.push(m),Y.enabled===!0&&Y.isPresenting===!0){let ct=_.xr.getDepthSensingMesh();ct!==null&&Qt(ct,N,-1/0,_.sortObjects)}Qt(S,N,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(nt,at),j=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,j&&Ot.addToRenderList(m,S),this.info.render.frame++,rt===!0&&st.beginShadows();let W=f.state.shadowsArray;Et.render(W,S,N),rt===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let J=m.opaque,F=m.transmissive;if(f.setupLights(),N.isArrayCamera){let ct=N.cameras;if(F.length>0)for(let xt=0,Ct=ct.length;xt<Ct;xt++){let It=ct[xt];Te(J,F,S,It)}j&&Ot.render(S);for(let xt=0,Ct=ct.length;xt<Ct;xt++){let It=ct[xt];pe(m,S,It,It.viewport)}}else F.length>0&&Te(J,F,S,N),j&&Ot.render(S),pe(m,S,N);U!==null&&(T.updateMultisampleRenderTarget(U),T.updateRenderTargetMipmap(U)),S.isScene===!0&&S.onAfterRender(_,S,N),se.resetDefaultState(),E=-1,M=null,x.pop(),x.length>0?(f=x[x.length-1],rt===!0&&st.setGlobalState(_.clippingPlanes,f.state.camera)):f=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function Qt(S,N,W,J){if(S.visible===!1)return;if(S.layers.test(N.layers)){if(S.isGroup)W=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(N);else if(S.isLight)f.pushLight(S),S.castShadow&&f.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||K.intersectsSprite(S)){J&&Nt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Lt);let xt=$.update(S),Ct=S.material;Ct.visible&&m.push(S,xt,Ct,W,Nt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||K.intersectsObject(S))){let xt=$.update(S),Ct=S.material;if(J&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Nt.copy(S.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),Nt.copy(xt.boundingSphere.center)),Nt.applyMatrix4(S.matrixWorld).applyMatrix4(Lt)),Array.isArray(Ct)){let It=xt.groups;for(let Vt=0,Gt=It.length;Vt<Gt;Vt++){let Pt=It[Vt],ee=Ct[Pt.materialIndex];ee&&ee.visible&&m.push(S,xt,ee,W,Nt.z,Pt)}}else Ct.visible&&m.push(S,xt,Ct,W,Nt.z,null)}}let ct=S.children;for(let xt=0,Ct=ct.length;xt<Ct;xt++)Qt(ct[xt],N,W,J)}function pe(S,N,W,J){let F=S.opaque,ct=S.transmissive,xt=S.transparent;f.setupLightsView(W),rt===!0&&st.setGlobalState(_.clippingPlanes,W),J&&ft.viewport(I.copy(J)),F.length>0&&ge(F,N,W),ct.length>0&&ge(ct,N,W),xt.length>0&&ge(xt,N,W),ft.buffers.depth.setTest(!0),ft.buffers.depth.setMask(!0),ft.buffers.color.setMask(!0),ft.setPolygonOffset(!1)}function Te(S,N,W,J){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[J.id]===void 0&&(f.state.transmissionRenderTarget[J.id]=new Rn(1,1,{generateMipmaps:!0,type:it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float")?vs:wn,minFilter:ii,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:jt.workingColorSpace}));let ct=f.state.transmissionRenderTarget[J.id],xt=J.viewport||I;ct.setSize(xt.z,xt.w);let Ct=_.getRenderTarget();_.setRenderTarget(ct),_.getClearColor(V),H=_.getClearAlpha(),H<1&&_.setClearColor(16777215,.5),_.clear(),j&&Ot.render(W);let It=_.toneMapping;_.toneMapping=kn;let Vt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),f.setupLightsView(J),rt===!0&&st.setGlobalState(_.clippingPlanes,J),ge(S,W,J),T.updateMultisampleRenderTarget(ct),T.updateRenderTargetMipmap(ct),it.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let Pt=0,ee=N.length;Pt<ee;Pt++){let le=N[Pt],he=le.object,Ne=le.geometry,ne=le.material,Ut=le.group;if(ne.side===Ke&&he.layers.test(J.layers)){let pn=ne.side;ne.side=Fe,ne.needsUpdate=!0,Pe(he,W,J,Ne,ne,Ut),ne.side=pn,ne.needsUpdate=!0,Gt=!0}}Gt===!0&&(T.updateMultisampleRenderTarget(ct),T.updateRenderTargetMipmap(ct))}_.setRenderTarget(Ct),_.setClearColor(V,H),Vt!==void 0&&(J.viewport=Vt),_.toneMapping=It}function ge(S,N,W){let J=N.isScene===!0?N.overrideMaterial:null;for(let F=0,ct=S.length;F<ct;F++){let xt=S[F],Ct=xt.object,It=xt.geometry,Vt=J===null?xt.material:J,Gt=xt.group;Ct.layers.test(W.layers)&&Pe(Ct,N,W,It,Vt,Gt)}}function Pe(S,N,W,J,F,ct){S.onBeforeRender(_,N,W,J,F,ct),S.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),F.onBeforeRender(_,N,W,J,S,ct),F.transparent===!0&&F.side===Ke&&F.forceSinglePass===!1?(F.side=Fe,F.needsUpdate=!0,_.renderBufferDirect(W,N,J,F,S,ct),F.side=Vn,F.needsUpdate=!0,_.renderBufferDirect(W,N,J,F,S,ct),F.side=Ke):_.renderBufferDirect(W,N,J,F,S,ct),S.onAfterRender(_,N,W,J,F,ct)}function cn(S,N,W){N.isScene!==!0&&(N=Jt);let J=Mt.get(S),F=f.state.lights,ct=f.state.shadowsArray,xt=F.state.version,Ct=bt.getParameters(S,F.state,ct,N,W),It=bt.getProgramCacheKey(Ct),Vt=J.programs;J.environment=S.isMeshStandardMaterial?N.environment:null,J.fog=N.fog,J.envMap=(S.isMeshStandardMaterial?B:y).get(S.envMap||J.environment),J.envMapRotation=J.environment!==null&&S.envMap===null?N.environmentRotation:S.envMapRotation,Vt===void 0&&(S.addEventListener("dispose",q),Vt=new Map,J.programs=Vt);let Gt=Vt.get(It);if(Gt!==void 0){if(J.currentProgram===Gt&&J.lightsStateVersion===xt)return Cn(S,Ct),Gt}else Ct.uniforms=bt.getUniforms(S),S.onBeforeCompile(Ct,_),Gt=bt.acquireProgram(Ct,It),Vt.set(It,Gt),J.uniforms=Ct.uniforms;let Pt=J.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Pt.clippingPlanes=st.uniform),Cn(S,Ct),J.needsLights=Xl(S),J.lightsStateVersion=xt,J.needsLights&&(Pt.ambientLightColor.value=F.state.ambient,Pt.lightProbe.value=F.state.probe,Pt.directionalLights.value=F.state.directional,Pt.directionalLightShadows.value=F.state.directionalShadow,Pt.spotLights.value=F.state.spot,Pt.spotLightShadows.value=F.state.spotShadow,Pt.rectAreaLights.value=F.state.rectArea,Pt.ltc_1.value=F.state.rectAreaLTC1,Pt.ltc_2.value=F.state.rectAreaLTC2,Pt.pointLights.value=F.state.point,Pt.pointLightShadows.value=F.state.pointShadow,Pt.hemisphereLights.value=F.state.hemi,Pt.directionalShadowMap.value=F.state.directionalShadowMap,Pt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,Pt.spotShadowMap.value=F.state.spotShadowMap,Pt.spotLightMatrix.value=F.state.spotLightMatrix,Pt.spotLightMap.value=F.state.spotLightMap,Pt.pointShadowMap.value=F.state.pointShadowMap,Pt.pointShadowMatrix.value=F.state.pointShadowMatrix),J.currentProgram=Gt,J.uniformsList=null,Gt}function we(S){if(S.uniformsList===null){let N=S.currentProgram.getUniforms();S.uniformsList=Pi.seqWithValue(N.seq,S.uniforms)}return S.uniformsList}function Cn(S,N){let W=Mt.get(S);W.outputColorSpace=N.outputColorSpace,W.batching=N.batching,W.batchingColor=N.batchingColor,W.instancing=N.instancing,W.instancingColor=N.instancingColor,W.instancingMorph=N.instancingMorph,W.skinning=N.skinning,W.morphTargets=N.morphTargets,W.morphNormals=N.morphNormals,W.morphColors=N.morphColors,W.morphTargetsCount=N.morphTargetsCount,W.numClippingPlanes=N.numClippingPlanes,W.numIntersection=N.numClipIntersection,W.vertexAlphas=N.vertexAlphas,W.vertexTangents=N.vertexTangents,W.toneMapping=N.toneMapping}function Wl(S,N,W,J,F){N.isScene!==!0&&(N=Jt),T.resetTextureUnits();let ct=N.fog,xt=J.isMeshStandardMaterial?N.environment:null,Ct=U===null?_.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Gi,It=(J.isMeshStandardMaterial?B:y).get(J.envMap||xt),Vt=J.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Gt=!!W.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Pt=!!W.morphAttributes.position,ee=!!W.morphAttributes.normal,le=!!W.morphAttributes.color,he=kn;J.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(he=_.toneMapping);let Ne=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ne=Ne!==void 0?Ne.length:0,Ut=Mt.get(J),pn=f.state.lights;if(rt===!0&&(St===!0||S!==M)){let qe=S===M&&J.id===E;st.setState(J,S,qe)}let ie=!1;J.version===Ut.__version?(Ut.needsLights&&Ut.lightsStateVersion!==pn.state.version||Ut.outputColorSpace!==Ct||F.isBatchedMesh&&Ut.batching===!1||!F.isBatchedMesh&&Ut.batching===!0||F.isBatchedMesh&&Ut.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ut.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ut.instancing===!1||!F.isInstancedMesh&&Ut.instancing===!0||F.isSkinnedMesh&&Ut.skinning===!1||!F.isSkinnedMesh&&Ut.skinning===!0||F.isInstancedMesh&&Ut.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ut.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ut.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ut.instancingMorph===!1&&F.morphTexture!==null||Ut.envMap!==It||J.fog===!0&&Ut.fog!==ct||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==st.numPlanes||Ut.numIntersection!==st.numIntersection)||Ut.vertexAlphas!==Vt||Ut.vertexTangents!==Gt||Ut.morphTargets!==Pt||Ut.morphNormals!==ee||Ut.morphColors!==le||Ut.toneMapping!==he||Ut.morphTargetsCount!==ne)&&(ie=!0):(ie=!0,Ut.__version=J.version);let tn=Ut.currentProgram;ie===!0&&(tn=cn(J,N,F));let hi=!1,ke=!1,Ji=!1,ue=tn.getUniforms(),ln=Ut.uniforms;if(ft.useProgram(tn.program)&&(hi=!0,ke=!0,Ji=!0),J.id!==E&&(E=J.id,ke=!0),hi||M!==S){ft.buffers.depth.getReversed()?(ht.copy(S.projectionMatrix),Zh(ht),Kh(ht),ue.setValue(w,"projectionMatrix",ht)):ue.setValue(w,"projectionMatrix",S.projectionMatrix),ue.setValue(w,"viewMatrix",S.matrixWorldInverse);let In=ue.map.cameraPosition;In!==void 0&&In.setValue(w,zt.setFromMatrixPosition(S.matrixWorld)),yt.logarithmicDepthBuffer&&ue.setValue(w,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&ue.setValue(w,"isOrthographic",S.isOrthographicCamera===!0),M!==S&&(M=S,ke=!0,Ji=!0)}if(F.isSkinnedMesh){ue.setOptional(w,F,"bindMatrix"),ue.setOptional(w,F,"bindMatrixInverse");let qe=F.skeleton;qe&&(qe.boneTexture===null&&qe.computeBoneTexture(),ue.setValue(w,"boneTexture",qe.boneTexture,T))}F.isBatchedMesh&&(ue.setOptional(w,F,"batchingTexture"),ue.setValue(w,"batchingTexture",F._matricesTexture,T),ue.setOptional(w,F,"batchingIdTexture"),ue.setValue(w,"batchingIdTexture",F._indirectTexture,T),ue.setOptional(w,F,"batchingColorTexture"),F._colorsTexture!==null&&ue.setValue(w,"batchingColorTexture",F._colorsTexture,T));let Xi=W.morphAttributes;if((Xi.position!==void 0||Xi.normal!==void 0||Xi.color!==void 0)&&Ht.update(F,W,tn),(ke||Ut.receiveShadow!==F.receiveShadow)&&(Ut.receiveShadow=F.receiveShadow,ue.setValue(w,"receiveShadow",F.receiveShadow)),J.isMeshGouraudMaterial&&J.envMap!==null&&(ln.envMap.value=It,ln.flipEnvMap.value=It.isCubeTexture&&It.isRenderTargetTexture===!1?-1:1),J.isMeshStandardMaterial&&J.envMap===null&&N.environment!==null&&(ln.envMapIntensity.value=N.environmentIntensity),ke&&(ue.setValue(w,"toneMappingExposure",_.toneMappingExposure),Ut.needsLights&&Jl(ln,Ji),ct&&J.fog===!0&&mt.refreshFogUniforms(ln,ct),mt.refreshMaterialUniforms(ln,J,k,et,f.state.transmissionRenderTarget[S.id]),Pi.upload(w,we(Ut),ln,T)),J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Pi.upload(w,we(Ut),ln,T),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&ue.setValue(w,"center",F.center),ue.setValue(w,"modelViewMatrix",F.modelViewMatrix),ue.setValue(w,"normalMatrix",F.normalMatrix),ue.setValue(w,"modelMatrix",F.matrixWorld),J.isShaderMaterial||J.isRawShaderMaterial){let qe=J.uniformsGroups;for(let In=0,Pn=qe.length;In<Pn;In++){let Qa=qe[In];D.update(Qa,tn),D.bind(Qa,tn)}}return tn}function Jl(S,N){S.ambientLightColor.needsUpdate=N,S.lightProbe.needsUpdate=N,S.directionalLights.needsUpdate=N,S.directionalLightShadows.needsUpdate=N,S.pointLights.needsUpdate=N,S.pointLightShadows.needsUpdate=N,S.spotLights.needsUpdate=N,S.spotLightShadows.needsUpdate=N,S.rectAreaLights.needsUpdate=N,S.hemisphereLights.needsUpdate=N}function Xl(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(S,N,W){Mt.get(S.texture).__webglTexture=N,Mt.get(S.depthTexture).__webglTexture=W;let J=Mt.get(S);J.__hasExternalTextures=!0,J.__autoAllocateDepthBuffer=W===void 0,J.__autoAllocateDepthBuffer||it.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),J.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(S,N){let W=Mt.get(S);W.__webglFramebuffer=N,W.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(S,N=0,W=0){U=S,A=N,R=W;let J=!0,F=null,ct=!1,xt=!1;if(S){let It=Mt.get(S);if(It.__useDefaultFramebuffer!==void 0)ft.bindFramebuffer(w.FRAMEBUFFER,null),J=!1;else if(It.__webglFramebuffer===void 0)T.setupRenderTarget(S);else if(It.__hasExternalTextures)T.rebindTextures(S,Mt.get(S.texture).__webglTexture,Mt.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Pt=S.depthTexture;if(It.__boundDepthTexture!==Pt){if(Pt!==null&&Mt.has(Pt)&&(S.width!==Pt.image.width||S.height!==Pt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(S)}}let Vt=S.texture;(Vt.isData3DTexture||Vt.isDataArrayTexture||Vt.isCompressedArrayTexture)&&(xt=!0);let Gt=Mt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Gt[N])?F=Gt[N][W]:F=Gt[N],ct=!0):S.samples>0&&T.useMultisampledRTT(S)===!1?F=Mt.get(S).__webglMultisampledFramebuffer:Array.isArray(Gt)?F=Gt[W]:F=Gt,I.copy(S.viewport),X.copy(S.scissor),z=S.scissorTest}else I.copy(dt).multiplyScalar(k).floor(),X.copy(lt).multiplyScalar(k).floor(),z=Dt;if(ft.bindFramebuffer(w.FRAMEBUFFER,F)&&J&&ft.drawBuffers(S,F),ft.viewport(I),ft.scissor(X),ft.setScissorTest(z),ct){let It=Mt.get(S.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+N,It.__webglTexture,W)}else if(xt){let It=Mt.get(S.texture),Vt=N||0;w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,It.__webglTexture,W||0,Vt)}E=-1},this.readRenderTargetPixels=function(S,N,W,J,F,ct,xt){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Mt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&xt!==void 0&&(Ct=Ct[xt]),Ct){ft.bindFramebuffer(w.FRAMEBUFFER,Ct);try{let It=S.texture,Vt=It.format,Gt=It.type;if(!yt.textureFormatReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!yt.textureTypeReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=S.width-J&&W>=0&&W<=S.height-F&&w.readPixels(N,W,J,F,kt.convert(Vt),kt.convert(Gt),ct)}finally{let It=U!==null?Mt.get(U).__webglFramebuffer:null;ft.bindFramebuffer(w.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(S,N,W,J,F,ct,xt){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ct=Mt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&xt!==void 0&&(Ct=Ct[xt]),Ct){let It=S.texture,Vt=It.format,Gt=It.type;if(!yt.textureFormatReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!yt.textureTypeReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(N>=0&&N<=S.width-J&&W>=0&&W<=S.height-F){ft.bindFramebuffer(w.FRAMEBUFFER,Ct);let Pt=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,Pt),w.bufferData(w.PIXEL_PACK_BUFFER,ct.byteLength,w.STREAM_READ),w.readPixels(N,W,J,F,kt.convert(Vt),kt.convert(Gt),0);let ee=U!==null?Mt.get(U).__webglFramebuffer:null;ft.bindFramebuffer(w.FRAMEBUFFER,ee);let le=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await $h(w,le,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,Pt),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,ct),w.deleteBuffer(Pt),w.deleteSync(le),ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(S,N=null,W=0){S.isTexture!==!0&&(Qi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),N=arguments[0]||null,S=arguments[1]);let J=Math.pow(2,-W),F=Math.floor(S.image.width*J),ct=Math.floor(S.image.height*J),xt=N!==null?N.x:0,Ct=N!==null?N.y:0;T.setTexture2D(S,0),w.copyTexSubImage2D(w.TEXTURE_2D,W,0,0,xt,Ct,F,ct),ft.unbindTexture()},this.copyTextureToTexture=function(S,N,W=null,J=null,F=0){S.isTexture!==!0&&(Qi("WebGLRenderer: copyTextureToTexture function signature has changed."),J=arguments[0]||null,S=arguments[1],N=arguments[2],F=arguments[3]||0,W=null);let ct,xt,Ct,It,Vt,Gt,Pt,ee,le,he=S.isCompressedTexture?S.mipmaps[F]:S.image;W!==null?(ct=W.max.x-W.min.x,xt=W.max.y-W.min.y,Ct=W.isBox3?W.max.z-W.min.z:1,It=W.min.x,Vt=W.min.y,Gt=W.isBox3?W.min.z:0):(ct=he.width,xt=he.height,Ct=he.depth||1,It=0,Vt=0,Gt=0),J!==null?(Pt=J.x,ee=J.y,le=J.z):(Pt=0,ee=0,le=0);let Ne=kt.convert(N.format),ne=kt.convert(N.type),Ut;N.isData3DTexture?(T.setTexture3D(N,0),Ut=w.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(T.setTexture2DArray(N,0),Ut=w.TEXTURE_2D_ARRAY):(T.setTexture2D(N,0),Ut=w.TEXTURE_2D),w.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,N.flipY),w.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),w.pixelStorei(w.UNPACK_ALIGNMENT,N.unpackAlignment);let pn=w.getParameter(w.UNPACK_ROW_LENGTH),ie=w.getParameter(w.UNPACK_IMAGE_HEIGHT),tn=w.getParameter(w.UNPACK_SKIP_PIXELS),hi=w.getParameter(w.UNPACK_SKIP_ROWS),ke=w.getParameter(w.UNPACK_SKIP_IMAGES);w.pixelStorei(w.UNPACK_ROW_LENGTH,he.width),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,he.height),w.pixelStorei(w.UNPACK_SKIP_PIXELS,It),w.pixelStorei(w.UNPACK_SKIP_ROWS,Vt),w.pixelStorei(w.UNPACK_SKIP_IMAGES,Gt);let Ji=S.isDataArrayTexture||S.isData3DTexture,ue=N.isDataArrayTexture||N.isData3DTexture;if(S.isRenderTargetTexture||S.isDepthTexture){let ln=Mt.get(S),Xi=Mt.get(N),qe=Mt.get(ln.__renderTarget),In=Mt.get(Xi.__renderTarget);ft.bindFramebuffer(w.READ_FRAMEBUFFER,qe.__webglFramebuffer),ft.bindFramebuffer(w.DRAW_FRAMEBUFFER,In.__webglFramebuffer);for(let Pn=0;Pn<Ct;Pn++)Ji&&w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Mt.get(S).__webglTexture,F,Gt+Pn),S.isDepthTexture?(ue&&w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Mt.get(N).__webglTexture,F,le+Pn),w.blitFramebuffer(It,Vt,ct,xt,Pt,ee,ct,xt,w.DEPTH_BUFFER_BIT,w.NEAREST)):ue?w.copyTexSubImage3D(Ut,F,Pt,ee,le+Pn,It,Vt,ct,xt):w.copyTexSubImage2D(Ut,F,Pt,ee,le+Pn,It,Vt,ct,xt);ft.bindFramebuffer(w.READ_FRAMEBUFFER,null),ft.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else ue?S.isDataTexture||S.isData3DTexture?w.texSubImage3D(Ut,F,Pt,ee,le,ct,xt,Ct,Ne,ne,he.data):N.isCompressedArrayTexture?w.compressedTexSubImage3D(Ut,F,Pt,ee,le,ct,xt,Ct,Ne,he.data):w.texSubImage3D(Ut,F,Pt,ee,le,ct,xt,Ct,Ne,ne,he):S.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,F,Pt,ee,ct,xt,Ne,ne,he.data):S.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,F,Pt,ee,he.width,he.height,Ne,he.data):w.texSubImage2D(w.TEXTURE_2D,F,Pt,ee,ct,xt,Ne,ne,he);w.pixelStorei(w.UNPACK_ROW_LENGTH,pn),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,ie),w.pixelStorei(w.UNPACK_SKIP_PIXELS,tn),w.pixelStorei(w.UNPACK_SKIP_ROWS,hi),w.pixelStorei(w.UNPACK_SKIP_IMAGES,ke),F===0&&N.generateMipmaps&&w.generateMipmap(Ut),ft.unbindTexture()},this.copyTextureToTexture3D=function(S,N,W=null,J=null,F=0){return S.isTexture!==!0&&(Qi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,J=arguments[1]||null,S=arguments[2],N=arguments[3],F=arguments[4]||0),Qi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(S,N,W,J,F)},this.initRenderTarget=function(S){Mt.get(S).__webglFramebuffer===void 0&&T.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?T.setTextureCube(S,0):S.isData3DTexture?T.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?T.setTexture2DArray(S,0):T.setTexture2D(S,0),ft.unbindTexture()},this.resetState=function(){A=0,R=0,U=null,ft.reset(),se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=jt._getUnpackColorSpace()}};var hs=class extends Ie{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dn,this.environmentIntensity=1,this.environmentRotation=new dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var us=class extends Wn{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Bt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},jc=new ce,ma=new sr,Vs=new Oi,Gs=new C,fr=class extends Ie{constructor(t=new Oe,e=new us){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vs.copy(n.boundingSphere),Vs.applyMatrix4(s),Vs.radius+=r,t.ray.intersectsSphere(Vs)===!1)return;jc.copy(s).invert(),ma.copy(t.ray).applyMatrix4(jc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=d,v=p;g<v;g++){let m=c.getX(g);Gs.fromBufferAttribute(u,m),tl(Gs,m,l,s,t,e,this)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=d,v=p;g<v;g++)Gs.fromBufferAttribute(u,g),tl(Gs,g,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function tl(i,t,e,n,s,r,a){let o=ma.distanceSqToPoint(i);if(o<e){let l=new C;ma.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var ze=class extends We{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Qe=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,p=(a-h)/d;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new pt:new C);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new C,s=[],r=[],a=[],o=new C,l=new ce;for(let p=0;p<=t;p++){let g=p/t;s[p]=this.getTangentAt(g,new C)}r[0]=new C,a[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(Ee(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(Ee(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ds=class extends Qe{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new pt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,p=c-this.aY;l=d*h-p*u+this.aX,c=d*u+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ga=class extends ds{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ya(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,p*=h,s(a,o,d,p)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Ws=new C,ao=new Ya,co=new Ya,lo=new Ya,_a=class extends Qe{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Ws.subVectors(s[0],s[1]).add(s[0]),c=Ws);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ws.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ws),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),p),v=Math.pow(u.distanceToSquared(d),p),m=Math.pow(d.distanceToSquared(h),p);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),ao.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,v,m),co.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,v,m),lo.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(ao.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),co.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),lo.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(ao.calc(l),co.calc(l),lo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function el(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Xm(i,t){let e=1-i;return e*e*t}function Ym(i,t){return 2*(1-i)*i*t}function qm(i,t){return i*i*t}function is(i,t,e,n){return Xm(i,t)+Ym(i,e)+qm(i,n)}function $m(i,t){let e=1-i;return e*e*e*t}function Zm(i,t){let e=1-i;return 3*e*e*i*t}function Km(i,t){return 3*(1-i)*i*i*t}function Qm(i,t){return i*i*i*t}function ss(i,t,e,n,s){return $m(i,t)+Zm(i,e)+Km(i,n)+Qm(i,s)}var pr=class extends Qe{constructor(t=new pt,e=new pt,n=new pt,s=new pt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new pt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ss(t,s.x,r.x,a.x,o.x),ss(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},xa=class extends Qe{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ss(t,s.x,r.x,a.x,o.x),ss(t,s.y,r.y,a.y,o.y),ss(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},mr=class extends Qe{constructor(t=new pt,e=new pt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new pt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new pt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},va=class extends Qe{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gr=class extends Qe{constructor(t=new pt,e=new pt,n=new pt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new pt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(is(t,s.x,r.x,a.x),is(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ya=class extends Qe{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(is(t,s.x,r.x,a.x),is(t,s.y,r.y,a.y),is(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},_r=class extends Qe{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new pt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(el(o,l.x,c.x,h.x,u.x),el(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new pt().fromArray(s))}return this}},Ma=Object.freeze({__proto__:null,ArcCurve:ga,CatmullRomCurve3:_a,CubicBezierCurve:pr,CubicBezierCurve3:xa,EllipseCurve:ds,LineCurve:mr,LineCurve3:va,QuadraticBezierCurve:gr,QuadraticBezierCurve3:ya,SplineCurve:_r}),Sa=class extends Qe{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ma[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Ma[s.type]().fromJSON(s))}return this}},Hi=class extends Sa{constructor(t){super(),this.type="Path",this.currentPoint=new pt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new mr(this.currentPoint.clone(),new pt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new gr(this.currentPoint.clone(),new pt(t,e),new pt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new pr(this.currentPoint.clone(),new pt(t,e),new pt(n,s),new pt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new _r(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new ds(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}};var xr=class i extends Oe{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new C,h=new pt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let p=n+u/e*s;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ve(a,3)),this.setAttribute("normal",new ve(o,3)),this.setAttribute("uv",new ve(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}};var fs=class extends Hi{constructor(t){super(t),this.uuid=li(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Hi().fromJSON(s))}return this}},jm={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Pl(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,d,p;if(n&&(r=sg(i,t,r,e)),i.length>80*e){o=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],d=i[g+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);p=Math.max(c-o,h-l),p=p!==0?32767/p:0}return ps(r,a,e,o,l,p,0),a}};function Pl(i,t,e,n,s){let r,a;if(s===mg(i,t,e,n)>0)for(r=t;r<e;r+=n)a=nl(r,i[r],i[r+1],a);else for(r=e-n;r>=t;r-=n)a=nl(r,i[r],i[r+1],a);return a&&Cr(a,a.next)&&(gs(a),a=a.next),a}function oi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Cr(e,e.next)||_e(e.prev,e,e.next)===0)){if(gs(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ps(i,t,e,n,s,r,a){if(!i)return;!a&&r&&lg(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?eg(i,n,s,r):tg(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),gs(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=ng(oi(i),t,e),ps(i,t,e,n,s,r,2)):a===2&&ig(i,t,e,n,s,r):ps(oi(i),t,e,n,s,r,1);break}}}function tg(i){let t=i.prev,e=i,n=i.next;if(_e(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,p=o>l?o>c?o:c:l>c?l:c,g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=p&&Ri(s,o,r,l,a,c,g.x,g.y)&&_e(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function eg(i,t,e,n){let s=i.prev,r=i,a=i.next;if(_e(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,p=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,v=o>l?o>c?o:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,f=ba(p,g,t,e,n),b=ba(v,m,t,e,n),x=i.prevZ,_=i.nextZ;for(;x&&x.z>=f&&_&&_.z<=b;){if(x.x>=p&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&Ri(o,h,l,u,c,d,x.x,x.y)&&_e(x.prev,x,x.next)>=0||(x=x.prevZ,_.x>=p&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Ri(o,h,l,u,c,d,_.x,_.y)&&_e(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;x&&x.z>=f;){if(x.x>=p&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==a&&Ri(o,h,l,u,c,d,x.x,x.y)&&_e(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;_&&_.z<=b;){if(_.x>=p&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==a&&Ri(o,h,l,u,c,d,_.x,_.y)&&_e(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function ng(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!Cr(s,r)&&Ul(s,n,n.next,r)&&ms(s,r)&&ms(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),gs(n),gs(n.next),n=i=r),n=n.next}while(n!==i);return oi(n)}function ig(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&dg(a,o)){let l=Ll(a,o);a=oi(a,a.next),l=oi(l,l.next),ps(a,t,e,n,s,r,0),ps(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function sg(i,t,e,n){let s=[],r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=Pl(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(ug(c));for(s.sort(rg),r=0;r<s.length;r++)e=og(s[r],e);return e}function rg(i,t){return i.x-t.x}function og(i,t){let e=ag(i,t);if(!e)return t;let n=Ll(e,i);return oi(n,n.next),oi(e,e.next)}function ag(i,t){let e=t,n=-1/0,s,r=i.x,a=i.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){let d=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=r&&d>n&&(n=d,s=e.x<e.next.x?e:e.next,d===r))return s}e=e.next}while(e!==t);if(!s)return null;let o=s,l=s.x,c=s.y,h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&Ri(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),ms(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&cg(s,e)))&&(s=e,h=u)),e=e.next;while(e!==o);return s}function cg(i,t){return _e(i.prev,i,t.prev)<0&&_e(t.next,i,i.next)<0}function lg(i,t,e,n){let s=i;do s.z===0&&(s.z=ba(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,hg(s)}function hg(i){let t,e,n,s,r,a,o,l,c=1;do{for(e=i,i=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(a>1);return i}function ba(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function ug(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Ri(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function dg(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!fg(i,t)&&(ms(i,t)&&ms(t,i)&&pg(i,t)&&(_e(i.prev,i,t.prev)||_e(i,t.prev,t))||Cr(i,t)&&_e(i.prev,i,i.next)>0&&_e(t.prev,t,t.next)>0)}function _e(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Cr(i,t){return i.x===t.x&&i.y===t.y}function Ul(i,t,e,n){let s=Xs(_e(i,t,e)),r=Xs(_e(i,t,n)),a=Xs(_e(e,n,i)),o=Xs(_e(e,n,t));return!!(s!==r&&a!==o||s===0&&Js(i,e,t)||r===0&&Js(i,n,t)||a===0&&Js(e,i,n)||o===0&&Js(e,t,n))}function Js(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Xs(i){return i>0?1:i<0?-1:0}function fg(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Ul(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function ms(i,t){return _e(i.prev,i,i.next)<0?_e(i,t,i.next)>=0&&_e(i,i.prev,t)>=0:_e(i,t,i.prev)<0||_e(i,i.next,t)<0}function pg(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Ll(i,t){let e=new Ea(i.i,i.x,i.y),n=new Ea(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function nl(i,t,e,n){let s=new Ea(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function gs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ea(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function mg(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var rs=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];il(t),sl(n,t);let a=t.length;e.forEach(il);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,sl(n,e[l]);let o=jm.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function il(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function sl(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var vr=class i extends Oe{constructor(t=new fs([new pt(.5,.5),new pt(-.5,.5),new pt(-.5,-.5),new pt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new ve(s,3)),this.setAttribute("uv",new ve(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:p-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,f=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:gg,x,_=!1,L,A,R,U;f&&(x=f.getSpacedPoints(h),_=!0,d=!1,L=f.computeFrenetFrames(h,!1),A=new C,R=new C,U=new C),d||(m=0,p=0,g=0,v=0);let E=o.extractPoints(c),M=E.shape,I=E.holes;if(!rs.isClockWise(M)){M=M.reverse();for(let j=0,ot=I.length;j<ot;j++){let w=I[j];rs.isClockWise(w)&&(I[j]=w.reverse())}}let z=rs.triangulateShape(M,I),V=M;for(let j=0,ot=I.length;j<ot;j++){let w=I[j];M=M.concat(w)}function H(j,ot,w){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(ot,w)}let G=M.length,et=z.length;function k(j,ot,w){let At,it,yt,ft=j.x-ot.x,Ft=j.y-ot.y,Mt=w.x-j.x,T=w.y-j.y,y=ft*ft+Ft*Ft,B=ft*T-Ft*Mt;if(Math.abs(B)>Number.EPSILON){let Z=Math.sqrt(y),Q=Math.sqrt(Mt*Mt+T*T),$=ot.x-Ft/Z,bt=ot.y+ft/Z,mt=w.x-T/Q,vt=w.y+Mt/Q,qt=((mt-$)*T-(vt-bt)*Mt)/(ft*T-Ft*Mt);At=$+ft*qt-j.x,it=bt+Ft*qt-j.y;let st=At*At+it*it;if(st<=2)return new pt(At,it);yt=Math.sqrt(st/2)}else{let Z=!1;ft>Number.EPSILON?Mt>Number.EPSILON&&(Z=!0):ft<-Number.EPSILON?Mt<-Number.EPSILON&&(Z=!0):Math.sign(Ft)===Math.sign(T)&&(Z=!0),Z?(At=-Ft,it=ft,yt=Math.sqrt(y)):(At=ft,it=Ft,yt=Math.sqrt(y/2))}return new pt(At/yt,it/yt)}let nt=[];for(let j=0,ot=V.length,w=ot-1,At=j+1;j<ot;j++,w++,At++)w===ot&&(w=0),At===ot&&(At=0),nt[j]=k(V[j],V[w],V[At]);let at=[],dt,lt=nt.concat();for(let j=0,ot=I.length;j<ot;j++){let w=I[j];dt=[];for(let At=0,it=w.length,yt=it-1,ft=At+1;At<it;At++,yt++,ft++)yt===it&&(yt=0),ft===it&&(ft=0),dt[At]=k(w[At],w[yt],w[ft]);at.push(dt),lt=lt.concat(dt)}for(let j=0;j<m;j++){let ot=j/m,w=p*Math.cos(ot*Math.PI/2),At=g*Math.sin(ot*Math.PI/2)+v;for(let it=0,yt=V.length;it<yt;it++){let ft=H(V[it],nt[it],At);ht(ft.x,ft.y,-w)}for(let it=0,yt=I.length;it<yt;it++){let ft=I[it];dt=at[it];for(let Ft=0,Mt=ft.length;Ft<Mt;Ft++){let T=H(ft[Ft],dt[Ft],At);ht(T.x,T.y,-w)}}}let Dt=g+v;for(let j=0;j<G;j++){let ot=d?H(M[j],lt[j],Dt):M[j];_?(R.copy(L.normals[0]).multiplyScalar(ot.x),A.copy(L.binormals[0]).multiplyScalar(ot.y),U.copy(x[0]).add(R).add(A),ht(U.x,U.y,U.z)):ht(ot.x,ot.y,0)}for(let j=1;j<=h;j++)for(let ot=0;ot<G;ot++){let w=d?H(M[ot],lt[ot],Dt):M[ot];_?(R.copy(L.normals[j]).multiplyScalar(w.x),A.copy(L.binormals[j]).multiplyScalar(w.y),U.copy(x[j]).add(R).add(A),ht(U.x,U.y,U.z)):ht(w.x,w.y,u/h*j)}for(let j=m-1;j>=0;j--){let ot=j/m,w=p*Math.cos(ot*Math.PI/2),At=g*Math.sin(ot*Math.PI/2)+v;for(let it=0,yt=V.length;it<yt;it++){let ft=H(V[it],nt[it],At);ht(ft.x,ft.y,u+w)}for(let it=0,yt=I.length;it<yt;it++){let ft=I[it];dt=at[it];for(let Ft=0,Mt=ft.length;Ft<Mt;Ft++){let T=H(ft[Ft],dt[Ft],At);_?ht(T.x,T.y+x[h-1].y,x[h-1].x+w):ht(T.x,T.y,u+w)}}}K(),rt();function K(){let j=s.length/3;if(d){let ot=0,w=G*ot;for(let At=0;At<et;At++){let it=z[At];Lt(it[2]+w,it[1]+w,it[0]+w)}ot=h+m*2,w=G*ot;for(let At=0;At<et;At++){let it=z[At];Lt(it[0]+w,it[1]+w,it[2]+w)}}else{for(let ot=0;ot<et;ot++){let w=z[ot];Lt(w[2],w[1],w[0])}for(let ot=0;ot<et;ot++){let w=z[ot];Lt(w[0]+G*h,w[1]+G*h,w[2]+G*h)}}n.addGroup(j,s.length/3-j,0)}function rt(){let j=s.length/3,ot=0;St(V,ot),ot+=V.length;for(let w=0,At=I.length;w<At;w++){let it=I[w];St(it,ot),ot+=it.length}n.addGroup(j,s.length/3-j,1)}function St(j,ot){let w=j.length;for(;--w>=0;){let At=w,it=w-1;it<0&&(it=j.length-1);for(let yt=0,ft=h+m*2;yt<ft;yt++){let Ft=G*yt,Mt=G*(yt+1),T=ot+At+Ft,y=ot+it+Ft,B=ot+it+Mt,Z=ot+At+Mt;zt(T,y,B,Z)}}}function ht(j,ot,w){l.push(j),l.push(ot),l.push(w)}function Lt(j,ot,w){Nt(j),Nt(ot),Nt(w);let At=s.length/3,it=b.generateTopUV(n,s,At-3,At-2,At-1);Jt(it[0]),Jt(it[1]),Jt(it[2])}function zt(j,ot,w,At){Nt(j),Nt(ot),Nt(At),Nt(ot),Nt(w),Nt(At);let it=s.length/3,yt=b.generateSideWallUV(n,s,it-6,it-3,it-2,it-1);Jt(yt[0]),Jt(yt[1]),Jt(yt[3]),Jt(yt[1]),Jt(yt[2]),Jt(yt[3])}function Nt(j){s.push(l[j*3+0]),s.push(l[j*3+1]),s.push(l[j*3+2])}function Jt(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return _g(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Ma[s.type]().fromJSON(s)),new i(n,t.options)}},gg={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new pt(r,a),new pt(o,l),new pt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],p=t[s*3+1],g=t[s*3+2],v=t[r*3],m=t[r*3+1],f=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new pt(a,1-l),new pt(c,1-u),new pt(d,1-g),new pt(v,1-f)]:[new pt(o,1-l),new pt(h,1-u),new pt(p,1-g),new pt(m,1-f)]}};function _g(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var yr=class i extends Oe{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/s,p=new C,g=new pt;for(let v=0;v<=s;v++){for(let m=0;m<=n;m++){let f=r+m/n*a;p.x=u*Math.cos(f),p.y=u*Math.sin(f),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/e+1)/2,g.y=(p.y/e+1)/2,h.push(g.x,g.y)}u+=d}for(let v=0;v<s;v++){let m=v*(n+1);for(let f=0;f<n;f++){let b=f+m,x=b,_=b+n+1,L=b+n+2,A=b+1;o.push(x,_,A),o.push(_,L,A)}}this.setIndex(o),this.setAttribute("position",new ve(l,3)),this.setAttribute("normal",new ve(c,3)),this.setAttribute("uv",new ve(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Jn=class extends Wn{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ml,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},_s=class extends Jn{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new pt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ee(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Bt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Bt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Bt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};function Ys(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function xg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ta=class extends ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:nc,endingEnd:nc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ic:r=t,o=2*e-n;break;case sc:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ic:a=t,l=2*n-e;break;case sc:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,g=(n-e)/(s-e),v=g*g,m=v*g,f=-d*m+2*d*v-d*g,b=(1+d)*m+(-1.5-2*d)*v+(-.5+d)*g+1,x=(-1-p)*m+(1.5+p)*v+.5*g,_=p*m-p*v;for(let L=0;L!==o;++L)r[L]=f*a[h+L]+b*a[c+L]+x*a[l+L]+_*a[u+L];return r}},wa=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Ra=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},an=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ys(e,this.TimeBufferType),this.values=Ys(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ys(t.times,Array),values:Ys(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new wa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ta(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case js:e=this.InterpolantFactoryMethodDiscrete;break;case Qo:e=this.InterpolantFactoryMethodLinear;break;case Dr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return js;case this.InterpolantFactoryMethodLinear:return Qo;case this.InterpolantFactoryMethodSmooth:return Dr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&xg(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Dr,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,p=u+n;for(let g=0;g!==n;++g){let v=e[u+g];if(v!==e[d+g]||v!==e[p+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let p=0;p!==n;++p)e[d+p]=e[u+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};an.prototype.TimeBufferType=Float32Array;an.prototype.ValueBufferType=Float32Array;an.prototype.DefaultInterpolation=Qo;var ai=class extends an{constructor(t,e,n){super(t,e,n)}};ai.prototype.ValueTypeName="bool";ai.prototype.ValueBufferType=Array;ai.prototype.DefaultInterpolation=js;ai.prototype.InterpolantFactoryMethodLinear=void 0;ai.prototype.InterpolantFactoryMethodSmooth=void 0;var Aa=class extends an{};Aa.prototype.ValueTypeName="color";var Ca=class extends an{};Ca.prototype.ValueTypeName="number";var Ia=class extends ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Je.slerpFlat(r,0,a,c-o,a,c,l);return r}},Mr=class extends an{InterpolantFactoryMethodLinear(t){return new Ia(this.times,this.values,this.getValueSize(),t)}};Mr.prototype.ValueTypeName="quaternion";Mr.prototype.InterpolantFactoryMethodSmooth=void 0;var ci=class extends an{constructor(t,e,n){super(t,e,n)}};ci.prototype.ValueTypeName="string";ci.prototype.ValueBufferType=Array;ci.prototype.DefaultInterpolation=js;ci.prototype.InterpolantFactoryMethodLinear=void 0;ci.prototype.InterpolantFactoryMethodSmooth=void 0;var Pa=class extends an{};Pa.prototype.ValueTypeName="vector";var Ua=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],g=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null}}},vg=new Ua,La=class{constructor(t){this.manager=t!==void 0?t:vg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};La.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vi=class extends Ie{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Bt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Sr=class extends Vi{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},ho=new ce,rl=new C,ol=new C,br=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pt(512,512),this.map=null,this.mapPass=null,this.matrix=new ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ls,this._frameExtents=new pt(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;rl.setFromMatrixPosition(t.matrixWorld),e.position.copy(rl),ol.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ol),e.updateMatrixWorld(),ho.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ho),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ho)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var al=new ce,Ki=new C,uo=new C,Da=class extends br{constructor(){super(new Ce(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new pt(4,2),this._viewportCount=6,this._viewports=[new ae(2,1,1,1),new ae(0,1,1,1),new ae(3,1,1,1),new ae(1,1,1,1),new ae(3,0,1,1),new ae(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ki.setFromMatrixPosition(t.matrixWorld),n.position.copy(Ki),uo.copy(n.position),uo.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(uo),n.updateMatrixWorld(),s.makeTranslation(-Ki.x,-Ki.y,-Ki.z),al.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(al)}},Er=class extends Vi{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Da}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},Na=class extends br{constructor(){super(new hr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},xs=class extends Vi{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ie.DEFAULT_UP),this.updateMatrix(),this.target=new Ie,this.shadow=new Na}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Tr=class extends Vi{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}};var qa="\\[\\]\\.:\\/",yg=new RegExp("["+qa+"]","g"),$a="[^"+qa+"]",Mg="[^"+qa.replace("\\.","")+"]",Sg=/((?:WC+[\/:])*)/.source.replace("WC",$a),bg=/(WCOD+)?/.source.replace("WCOD",Mg),Eg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$a),Tg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$a),wg=new RegExp("^"+Sg+bg+Eg+Tg+"$"),Rg=["material","materials","bones","map"],Fa=class{constructor(t,e,n){let s=n||me.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},me=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(yg,"")}static parseTrackName(t){let e=wg.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Rg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};me.Composite=Fa;me.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};me.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};me.prototype.GetterByBindingType=[me.prototype._getValue_direct,me.prototype._getValue_array,me.prototype._getValue_arrayElement,me.prototype._getValue_toArray];me.prototype.SetterByBindingTypeAndVersioning=[[me.prototype._setValue_direct,me.prototype._setValue_direct_setNeedsUpdate,me.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[me.prototype._setValue_array,me.prototype._setValue_array_setNeedsUpdate,me.prototype._setValue_array_setMatrixWorldNeedsUpdate],[me.prototype._setValue_arrayElement,me.prototype._setValue_arrayElement_setNeedsUpdate,me.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[me.prototype._setValue_fromArray,me.prototype._setValue_fromArray_setNeedsUpdate,me.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var n0=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var fe=(1+Math.sqrt(5))/2,je=1/fe,Cg=.94,Ig=.885,Ur=.88,Pg=[[0,1,fe],[0,1,-fe],[1,fe,0],[-1,fe,0],[fe,0,1],[fe,0,-1],[-fe,0,1],[-fe,0,-1],[1,-fe,0],[-1,-fe,0],[0,-1,fe],[0,-1,-fe]],Dl=[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1],[0,fe,je],[0,fe,-je],[0,-fe,je],[0,-fe,-je],[je,0,fe],[je,0,-fe],[-je,0,fe],[-je,0,-fe],[fe,je,0],[fe,-je,0],[-fe,je,0],[-fe,-je,0]],Ug=new C(1,0,0),Lg=new C(0,0,-1),Dg=new C(0,1,0),Ng=new ce().makeBasis(Ug,Lg,Dg),Nl=He.degToRad(68),Za=38,ys=.42,Fl=.88,Fg=5.2,Og=5.2,An={obsidian:{name:"흑요석 제단",exposure:1.08,die:{baseBg:["#1d1c27","#111018"],noiseTint:"rgba(164, 148, 255, 0.055)",borderColor:"rgba(138, 108, 255, 0.42)",borderWidth:4,textColor:"#f3f1ff",textShadow:"rgba(91, 43, 240, 0.55)",accent12Color:"#d9c6ff",accent1Color:"#ff7086",fontFamily:'Georgia, "Times New Roman", serif',fontWeight:"700",roughness:.36,metalness:.24,clearcoat:.18,clearcoatRoughness:.35,bevelColor:3485261,bevelRoughness:.24,bevelMetalness:.58,envIntensity:1,emissive12:5975024,emissive1:10886196},lights:{ambient:[2498872,.9],hemi:[12499199,1183770,.65],key:[15921407,2.35,[3.2,7.6,4.4]],rim:[7291647,2.2,[-4.2,3,-3.4]],accent:[5975024,.95,[0,.55,0]]},fx:{critSuccessColor:9266175,critSuccessSub:15723007,critFailColor:14232392,critFailSub:6033694,particleCount:64}},velvet:{name:"자정 펠트",exposure:1.04,die:{baseBg:["#232734","#141721"],noiseTint:"rgba(235, 206, 150, 0.04)",borderColor:"rgba(222, 187, 118, 0.46)",borderWidth:3.5,textColor:"#edd093",textShadow:"rgba(0, 0, 0, 0.72)",accent12Color:"#ffe7ad",accent1Color:"#d96b6b",fontFamily:'"Palatino Linotype", Georgia, serif',fontWeight:"700",roughness:.22,metalness:.12,clearcoat:.72,clearcoatRoughness:.16,bevelColor:4931888,bevelRoughness:.26,bevelMetalness:.62,envIntensity:1.15,emissive12:14263361,emissive1:9380900},lights:{ambient:[2367260,.85],hemi:[16771532,1447453,.6],key:[16773078,2.55,[2.8,7.8,3.8]],rim:[8295881,1.45,[-4,3.2,-3.2]],accent:[13935705,.55,[0,.5,0]]},fx:{critSuccessColor:15780213,critSuccessSub:16774614,critFailColor:12071474,critFailSub:4528152,particleCount:56}},aether:{name:"성운의 원",exposure:1.14,die:{baseBg:["#3a4152","#1f2430"],noiseTint:"rgba(180, 232, 255, 0.06)",borderColor:"rgba(148, 224, 255, 0.36)",borderWidth:2.5,textColor:"#eefaff",textShadow:"rgba(72, 204, 255, 0.45)",accent12Color:"#8df0ff",accent1Color:"#ff6961",fontFamily:'-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',fontWeight:"600",roughness:.27,metalness:.78,clearcoat:.25,clearcoatRoughness:.22,bevelColor:7307164,bevelRoughness:.16,bevelMetalness:.9,envIntensity:1.45,emissive12:3918325,emissive1:14235706},lights:{ambient:[1844534,.78],hemi:[14087423,1380644,.75],key:[16120831,2.45,[3.6,7.2,4.2]],rim:[4573439,2.3,[-4.4,3.4,-3.2]],accent:[7096319,.9,[0,.45,0]]},fx:{critSuccessColor:6546175,critSuccessSub:10189567,critFailColor:16729685,critFailSub:7017504,particleCount:72}}};function Bg(i){let t=Math.round(Number(i));return Number.isFinite(t)?Math.max(1,Math.min(12,t)):12}function Ye(i){return 1-Math.pow(1-i,3)}function zg(i){return 1-Math.pow(1-i,4)}function Pr(i){let t=i>>>0;return function(){t=t+1831565813>>>0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Hg(i){let t=i/Math.sqrt(3),e=Dl.map(([b,x,_])=>new C(b*t,x*t,_*t)),n=Dl.map(([b,x,_])=>new C(b,x,_)),s=[],r=[],a=[],o=[],l=new Array(12),c=[],h=new Map,u=Array.from({length:e.length},()=>[]),d=(b,x,_,L,A,R,U,E,M,I)=>{let X=new C().subVectors(x,b),z=new C().subVectors(_,b);new C().crossVectors(X,z).dot(I)<0&&([x,_]=[_,x],[A,R]=[R,A],[E,M]=[M,E]),s.push(b.x,b.y,b.z,x.x,x.y,x.z,_.x,_.y,_.z),r.push(L.x,L.y,L.z,A.x,A.y,A.z,R.x,R.y,R.z),a.push(U[0],U[1],E[0],E[1],M[0],M[1])};for(let b=0;b<12;b++){let x=new C(...Pg[b]).normalize(),_=[];for(let H=0;H<n.length;H++)n[H].dot(x)>1&&_.push(H);let L=new C;for(let H of _)L.add(e[H]);L.divideScalar(_.length);let R=new C().subVectors(e[_[0]],L).clone().normalize(),U=new C().crossVectors(R,x).normalize();_.sort((H,G)=>{let et=new C().subVectors(e[H],L),k=new C().subVectors(e[G],L),nt=Math.atan2(et.dot(R),et.dot(U)),at=Math.atan2(k.dot(R),k.dot(U));return nt-at});let E=_.map(H=>L.clone().lerp(e[H],Ig)),M=E[0].distanceTo(L),I=new ce().makeBasis(U,R,x),X=new ce().multiplyMatrices(Ng,I.clone().transpose());l[b]=new Je().setFromRotationMatrix(X);let z=s.length/3,V=E.map(H=>{let G=new C().subVectors(H,L),et=G.dot(U),k=G.dot(R);return[.5+et/(2*M)*Ur,.5+k/(2*M)*Ur]});for(let H=1;H<=3;H++)d(E[0],E[H],E[H+1],x,x,x,V[0],V[H],V[H+1],x);o.push({start:z,count:9,materialIndex:b});for(let H=0;H<5;H++){let G=_[H],et=_[(H+1)%5],k=E[H],nt=E[(H+1)%5];h.set(`${G}_${et}`,{vi:G,vj:et,ptI:k,ptJ:nt,normal:x}),u[G].push(k)}c.push({normal:x,center:L})}let p=s.length/3,g=[.5,.5];for(let b of h.values()){if(b.vi>b.vj)continue;let x=h.get(`${b.vj}_${b.vi}`);if(!x)continue;let _=new C().addVectors(b.normal,x.normal).normalize(),L=b.ptI,A=b.ptJ,R=x.ptJ,U=x.ptI;d(L,R,U,_,_,_,g,g,g,_),d(L,U,A,_,_,_,g,g,g,_)}for(let b=0;b<u.length;b++){let x=u[b];if(x.length!==3)continue;let _=e[b].clone().normalize();d(x[0],x[1],x[2],_,_,_,g,g,g,_)}let v=s.length/3-p;o.push({start:p,count:v,materialIndex:12});let m=new Oe;m.setAttribute("position",new ve(s,3)),m.setAttribute("normal",new ve(r,3)),m.setAttribute("uv",new ve(a,2));for(let b of o)m.addGroup(b.start,b.count,b.materialIndex);let f=c[0].center.length();return{geometry:m,faceTargets:l,restY:f,circumRadius:i}}function Ir(i,t,e,n){i.beginPath();for(let s=0;s<5;s++){let r=-Math.PI/2+s*Math.PI*2/5,a=t+Math.cos(r)*n,o=e+Math.sin(r)*n;s===0?i.moveTo(a,o):i.lineTo(a,o)}i.closePath()}function kg(i,t,e){let n=An[i].die,s=512,r=s/2,a=s/2,o=s/2*Ur,l=document.createElement("canvas");l.width=s,l.height=s;let c=l.getContext("2d"),h=c.createRadialGradient(r,a-36,18,r,a,o*1.12);h.addColorStop(0,n.baseBg[0]),h.addColorStop(1,n.baseBg[1]),c.fillStyle=h,c.fillRect(0,0,s,s);let u=Pr(t*997+i.length*131);if(i==="aether"){c.save(),c.strokeStyle=n.noiseTint,c.lineWidth=1;for(let x=0;x<180;x++){let _=u()*s;c.beginPath(),c.moveTo(0,_),c.lineTo(s,_+(u()-.5)*14),c.stroke()}c.restore()}else{c.fillStyle=n.noiseTint;for(let x=0;x<240;x++){let _=u()*s,L=u()*s,A=.8+u()*2.2;c.beginPath(),c.arc(_,L,A,0,Math.PI*2),c.fill()}}if(c.save(),Ir(c,r,a,o*.99),c.strokeStyle="rgba(0, 0, 0, 0.34)",c.lineWidth=18,c.stroke(),c.restore(),c.save(),Ir(c,r,a,o*.84),t===12?(c.strokeStyle=n.accent12Color,c.lineWidth=n.borderWidth+1):t===1?(c.strokeStyle=n.accent1Color,c.lineWidth=n.borderWidth+.5):(c.strokeStyle=n.borderColor,c.lineWidth=n.borderWidth),c.stroke(),i==="obsidian"){c.fillStyle=t===12?n.accent12Color:t===1?n.accent1Color:n.borderColor;for(let x=0;x<5;x++){let _=-Math.PI/2+x*Math.PI*2/5,L=r+Math.cos(_)*o*.72,A=a+Math.sin(_)*o*.72;c.beginPath(),c.arc(L,A,3.2,0,Math.PI*2),c.fill()}}else if(i==="velvet")Ir(c,r,a,o*.78),c.strokeStyle="rgba(235, 200, 128, 0.22)",c.lineWidth=1.5,c.stroke();else if(i==="aether"){c.strokeStyle="rgba(148, 224, 255, 0.45)",c.lineWidth=2;for(let x=0;x<5;x++){let _=-Math.PI/2+x*Math.PI*2/5,L=r+Math.cos(_)*o*.78,A=a+Math.sin(_)*o*.78,R=r+Math.cos(_)*o*.89,U=a+Math.sin(_)*o*.89;c.beginPath(),c.moveTo(L,A),c.lineTo(R,U),c.stroke()}}c.restore(),t===12?(c.save(),c.fillStyle=n.accent12Color,c.translate(r,a-92),c.beginPath(),c.moveTo(0,-11),c.lineTo(3.5,-3.5),c.lineTo(11,0),c.lineTo(3.5,3.5),c.lineTo(0,11),c.lineTo(-3.5,3.5),c.lineTo(-11,0),c.lineTo(-3.5,-3.5),c.closePath(),c.fill(),c.restore()):t===1&&(c.save(),c.strokeStyle=n.accent1Color,c.lineWidth=3,c.beginPath(),c.moveTo(r-14,a+88),c.lineTo(r,a+98),c.lineTo(r+14,a+88),c.stroke(),c.restore());let d=String(t),p=d.length===2?142:162,g=a+12;c.save(),c.font=`${n.fontWeight} ${p}px ${n.fontFamily}`,c.textAlign="center",c.textBaseline="middle",c.shadowColor=n.textShadow,c.shadowBlur=12,c.shadowOffsetY=3,c.fillStyle=t===12?n.accent12Color:t===1?n.accent1Color:n.textColor,c.fillText(d,r,g),(t===6||t===9)&&(c.shadowBlur=0,c.fillRect(r-26,g+72,52,6)),c.restore();let v=document.createElement("canvas");v.width=256,v.height=256;let m=v.getContext("2d");m.fillStyle="#c8c8c8",m.fillRect(0,0,256,256),m.save(),Ir(m,128,128,128*Ur*.84),m.strokeStyle="#606060",m.lineWidth=2.5,m.stroke(),m.font=`${n.fontWeight} ${Math.round(p*.5)}px ${n.fontFamily}`,m.textAlign="center",m.textBaseline="middle",m.fillStyle="#363636",m.fillText(d,128,134),(t===6||t===9)&&m.fillRect(115,167,26,3),m.restore();let f=new ze(l);f.colorSpace=xe,f.anisotropy=e;let b=new ze(v);return b.anisotropy=e,{colorTex:f,bumpTex:b}}function Vg(){let i=document.createElement("canvas");i.width=128,i.height=128;let t=i.getContext("2d"),e=t.createRadialGradient(64,64,2,64,64,64);e.addColorStop(0,"rgba(255, 255, 255, 1)"),e.addColorStop(.28,"rgba(255, 255, 255, 0.72)"),e.addColorStop(.65,"rgba(255, 255, 255, 0.16)"),e.addColorStop(1,"rgba(255, 255, 255, 0)"),t.fillStyle=e,t.fillRect(0,0,128,128);let n=new ze(i);return n.colorSpace=xe,n}function Gg(){let i=document.createElement("canvas");i.width=256,i.height=256;let t=i.getContext("2d"),e=t.createRadialGradient(128,128,14,128,128,124);return e.addColorStop(0,"rgba(0, 0, 0, 0.82)"),e.addColorStop(.45,"rgba(0, 0, 0, 0.42)"),e.addColorStop(.78,"rgba(0, 0, 0, 0.1)"),e.addColorStop(1,"rgba(0, 0, 0, 0)"),t.fillStyle=e,t.fillRect(0,0,256,256),new ze(i)}function Wg(i,t){let e=new zi(i),n=new hs;n.background=new Bt(723727);let s=t==="velvet"?[{pos:[0,7,2],rot:[Math.PI/2.2,0,0],size:[8,8],color:16770754},{pos:[-7,3,-3],rot:[0,Math.PI/2.6,0],size:[6,5],color:8098503},{pos:[7,4,1],rot:[0,-Math.PI/2,0],size:[5,5],color:14598550}]:t==="aether"?[{pos:[0,7,1],rot:[Math.PI/2,0,0],size:[9,9],color:15268351},{pos:[-7,3,-2],rot:[0,Math.PI/2.2,0],size:[6,6],color:5690623},{pos:[7,2.5,2],rot:[0,-Math.PI/2.2,0],size:[6,5],color:9071615}]:[{pos:[0,7,2],rot:[Math.PI/2.1,0,0],size:[8,8],color:15460607},{pos:[-7,3,-3],rot:[0,Math.PI/2.4,0],size:[6,6],color:8015359},{pos:[7,3,2],rot:[0,-Math.PI/2.2,0],size:[5,5],color:4932213}],r=[],a=[];for(let l of s){let c=new Be(l.size[0],l.size[1]),h=new Xe({color:l.color,side:Ke}),u=new de(c,h);u.position.set(...l.pos),u.rotation.set(...l.rot),n.add(u),r.push(c),a.push(h)}let o=e.fromScene(n,.045);return e.dispose(),r.forEach(l=>l.dispose()),a.forEach(l=>l.dispose()),o}function Jg(i,t){let e=new zn,n={geometries:[],materials:[],textures:[]},s=null,r=null,a=(o,l,...c)=>{o&&n.geometries.push(o),l&&n.materials.push(l);for(let h of c)h&&n.textures.push(h)};if(i==="obsidian"){let l=document.createElement("canvas");l.width=1024,l.height=1024;let c=l.getContext("2d"),h=1024/2,u=1024/2,d=c.createRadialGradient(h,u,40,h,u,490);d.addColorStop(0,"rgba(34, 31, 46, 0.98)"),d.addColorStop(.64,"rgba(22, 20, 30, 0.96)"),d.addColorStop(.76,"rgba(17, 16, 22, 0.72)"),d.addColorStop(.92,"rgba(15, 15, 16, 0.12)"),d.addColorStop(1,"rgba(15, 15, 16, 0)"),c.fillStyle=d,c.fillRect(0,0,1024,1024);let p=Pr(4211);for(let R=0;R<600;R++){let U=p()*Math.PI*2,E=Math.sqrt(p())*370;c.fillStyle=p()>.5?"rgba(140, 125, 200, 0.035)":"rgba(0, 0, 0, 0.14)",c.fillRect(h+Math.cos(U)*E,u+Math.sin(U)*E,2+p()*3,2)}c.strokeStyle="rgba(255, 255, 255, 0.06)",c.lineWidth=2,c.beginPath(),c.arc(h,u,355,0,Math.PI*2),c.stroke();let g=new ze(l);g.colorSpace=xe,g.anisotropy=t;let v=new Be(5,5),m=new Jn({map:g,transparent:!0,roughness:.84,metalness:.14,depthWrite:!1}),f=new de(v,m);f.rotation.x=-Math.PI/2,f.receiveShadow=!0,e.add(f),a(v,m,g);let b=document.createElement("canvas");b.width=1024,b.height=1024;let x=b.getContext("2d");x.strokeStyle="rgba(255, 255, 255, 0.85)",x.lineWidth=2.5,x.beginPath(),x.arc(h,u,345,0,Math.PI*2),x.stroke(),x.lineWidth=1.6,x.strokeStyle="rgba(255, 255, 255, 0.52)",x.beginPath(),x.arc(h,u,324,0,Math.PI*2),x.stroke(),x.beginPath(),x.arc(h,u,224,0,Math.PI*2),x.stroke();for(let R=0;R<12;R++){let U=R*Math.PI*2/12-Math.PI/2,E=h+Math.cos(U)*324,M=u+Math.sin(U)*324,I=h+Math.cos(U)*356,X=u+Math.sin(U)*356;x.lineWidth=R%3===0?3:1.6,x.beginPath(),x.moveTo(E,M),x.lineTo(I,X),x.stroke();let z=h+Math.cos(U)*292,V=u+Math.sin(U)*292;x.fillStyle="rgba(255, 255, 255, 0.65)",x.beginPath(),x.arc(z,V,R%3===0?4.2:2.4,0,Math.PI*2),x.fill()}x.strokeStyle="rgba(255, 255, 255, 0.16)",x.lineWidth=1.4,x.beginPath();for(let R=0;R<=12;R++){let U=R*Math.PI*2/12-Math.PI/2,E=h+Math.cos(U)*324,M=u+Math.sin(U)*324;R===0?x.moveTo(E,M):x.lineTo(E,M)}x.stroke();let _=new ze(b);_.colorSpace=xe,_.anisotropy=t;let L=new Be(4.85,4.85);s=new Xe({map:_,color:new Bt(8148223),transparent:!0,opacity:.42,blending:Tn,depthWrite:!1});let A=new de(L,s);A.rotation.x=-Math.PI/2,A.position.y=.004,e.add(A),a(L,s,_)}else if(i==="velvet"){let o=document.createElement("canvas");o.width=512,o.height=512;let l=o.getContext("2d"),c=l.createRadialGradient(256,256,120,256,256,252);c.addColorStop(0,"rgba(0, 0, 0, 0.72)"),c.addColorStop(.75,"rgba(0, 0, 0, 0.34)"),c.addColorStop(1,"rgba(0, 0, 0, 0)"),l.fillStyle=c,l.fillRect(0,0,512,512);let h=new ze(o),u=new Be(5.1,5.1),d=new Xe({map:h,transparent:!0,depthWrite:!1}),p=new de(u,d);p.rotation.x=-Math.PI/2,p.position.y=-.008,e.add(p),a(u,d,h);let g=document.createElement("canvas");g.width=1024,g.height=1024;let v=g.getContext("2d"),m=512,f=512,b=v.createRadialGradient(m,f,30,m,f,460);b.addColorStop(0,"#1e2531"),b.addColorStop(.75,"#151a24"),b.addColorStop(1,"#0e1118"),v.fillStyle=b,v.fillRect(0,0,1024,1024);let x=Pr(8831);for(let nt=0;nt<3200;nt++){let at=x()*1024,dt=x()*1024,lt=3+x()*7,Dt=x()*Math.PI*2;v.strokeStyle=x()>.5?"rgba(255, 240, 215, 0.025)":"rgba(0, 0, 0, 0.12)",v.lineWidth=1,v.beginPath(),v.moveTo(at,dt),v.lineTo(at+Math.cos(Dt)*lt,dt+Math.sin(Dt)*lt),v.stroke()}let _=new ze(g);_.colorSpace=xe,_.anisotropy=t;let L=new xr(2.02,8),A=new Jn({map:_,roughness:.94,metalness:.04}),R=new de(L,A);R.rotation.x=-Math.PI/2,R.rotation.z=Math.PI/8,R.receiveShadow=!0,e.add(R),a(L,A,_);let U=nt=>{let at=[];for(let dt=0;dt<8;dt++){let lt=Math.PI/8+dt*Math.PI*2/8;at.push(new pt(Math.cos(lt)*nt,Math.sin(lt)*nt))}return at},E=new fs(U(2.16)),M=new Hi(U(1.94).reverse());E.holes.push(M);let I=new vr(E,{depth:.14,bevelEnabled:!0,bevelThickness:.03,bevelSize:.025,bevelSegments:2}),X=new Jn({color:1775639,roughness:.56,metalness:.18}),z=new de(I,X);z.rotation.x=-Math.PI/2,z.position.y=-.01,z.castShadow=!0,z.receiveShadow=!0,e.add(z),a(I,X);let V=document.createElement("canvas");V.width=512,V.height=512;let H=V.getContext("2d");H.strokeStyle="rgba(255, 255, 255, 0.9)",H.lineWidth=3,H.beginPath();for(let nt=0;nt<=8;nt++){let at=Math.PI/8+nt*Math.PI*2/8,dt=256+Math.cos(at)*214,lt=256+Math.sin(at)*214;nt===0?H.moveTo(dt,lt):H.lineTo(dt,lt)}H.stroke(),H.strokeStyle="rgba(255, 255, 255, 0.35)",H.lineWidth=1.5,H.beginPath(),H.arc(256,256,138,0,Math.PI*2),H.stroke();let G=new ze(V);G.colorSpace=xe;let et=new Be(4.1,4.1);s=new Xe({map:G,color:new Bt(14464104),transparent:!0,opacity:.42,blending:Tn,depthWrite:!1});let k=new de(et,s);k.rotation.x=-Math.PI/2,k.position.y=.004,e.add(k),a(et,s,G)}else{let o=document.createElement("canvas");o.width=1024,o.height=1024;let l=o.getContext("2d"),c=512,h=512,u=l.createRadialGradient(c,h,18,c,h,485);u.addColorStop(0,"rgba(32, 46, 70, 0.78)"),u.addColorStop(.45,"rgba(22, 24, 42, 0.56)"),u.addColorStop(.78,"rgba(15, 16, 22, 0.22)"),u.addColorStop(1,"rgba(15, 15, 16, 0)"),l.fillStyle=u,l.fillRect(0,0,1024,1024);let d=Pr(1907);for(let L=0;L<160;L++){let A=d()*Math.PI*2,R=40+Math.sqrt(d())*370,U=.1+d()*.35;l.fillStyle=`rgba(170, 232, 255, ${U.toFixed(2)})`,l.beginPath(),l.arc(c+Math.cos(A)*R,h+Math.sin(A)*R,.9+d()*1.6,0,Math.PI*2),l.fill()}let p=new ze(o);p.colorSpace=xe,p.anisotropy=t;let g=new Be(5.1,5.1),v=new Jn({map:p,transparent:!0,roughness:.32,metalness:.42,depthWrite:!1}),m=new de(g,v);m.rotation.x=-Math.PI/2,m.receiveShadow=!0,e.add(m),a(g,v,p);let f=document.createElement("canvas");f.width=1024,f.height=1024;let b=f.getContext("2d");b.strokeStyle="rgba(255, 255, 255, 0.85)",b.lineWidth=2.2,b.beginPath(),b.arc(c,h,352,0,Math.PI*2),b.stroke(),b.save(),b.setLineDash([28,18]),b.strokeStyle="rgba(255, 255, 255, 0.45)",b.lineWidth=1.6,b.beginPath(),b.arc(c,h,386,0,Math.PI*2),b.stroke(),b.restore(),b.strokeStyle="rgba(255, 255, 255, 0.35)",b.lineWidth=1.4,b.beginPath(),b.arc(c,h,240,0,Math.PI*2),b.stroke();for(let L=0;L<60;L++){let A=L*Math.PI*2/60-Math.PI/2,R=L%5===0,U=R?334:344,E=R?364:356;b.strokeStyle=R?"rgba(255, 255, 255, 0.88)":"rgba(255, 255, 255, 0.3)",b.lineWidth=R?2.6:1.2,b.beginPath(),b.moveTo(c+Math.cos(A)*U,h+Math.sin(A)*U),b.lineTo(c+Math.cos(A)*E,h+Math.sin(A)*E),b.stroke()}let x=new ze(f);x.colorSpace=xe,x.anisotropy=t;let _=new Be(4.95,4.95);s=new Xe({map:x,color:new Bt(7068927),transparent:!0,opacity:.48,blending:Tn,depthWrite:!1}),r=new de(_,s),r.rotation.x=-Math.PI/2,r.position.y=.005,e.add(r),a(_,s,x)}return{group:e,disposables:n,runeOverlayMat:s,orbitRingMesh:r}}function Xg(i,{theme:t="obsidian",callbacks:e={}}={}){if(!i)throw new Error("createDiceStage requires a valid container element.");let n=An[t]?t:"obsidian",s=12,r=!1,a=null,o=null,l=new dr({antialias:!0,alpha:!0,powerPreference:"high-performance"});l.setClearColor(0,0),l.outputColorSpace=xe,l.toneMapping=Ba,l.shadowMap.enabled=!0,l.shadowMap.type=Oa,l.domElement.style.display="block",l.domElement.style.width="100%",l.domElement.style.height="100%",i.appendChild(l.domElement);let c=Math.min(4,l.capabilities.getMaxAnisotropy()),h=new hs,u=new Ce(Za,1,.5,80),d=new C(0,12,5),p=new C(0,.08,0),g=new Tr(16777215,.8),v=new Sr(16777215,1118481,.6),m=new xs(16777215,2.3);m.castShadow=!0,m.shadow.mapSize.set(1024,1024),m.shadow.camera.near=1,m.shadow.camera.far=22,m.shadow.camera.left=-3.4,m.shadow.camera.right=3.4,m.shadow.camera.top=3.4,m.shadow.camera.bottom=-3.4,m.shadow.bias=-5e-4,m.shadow.radius=3;let f=new xs(7291647,2),b=new Er(5975024,.9,9,1.8);h.add(g,v,m,f,b);let x=Hg(Cg),_=new de(x.geometry,[]);_.castShadow=!0,_.receiveShadow=!1,_.position.set(0,x.restY,0),_.quaternion.copy(x.faceTargets[s-1]),h.add(_);let L=Gg(),A=new Be(2.15,2.15),R=new Xe({map:L,transparent:!0,opacity:.56,depthWrite:!1}),U=new de(A,R);U.rotation.x=-Math.PI/2,U.position.set(0,.002,0),h.add(U);let E=Vg(),M=new Be(3.8,3.8),I=new Xe({map:E,color:9266175,transparent:!0,opacity:0,blending:Tn,depthWrite:!1}),X=new de(M,I);X.rotation.x=-Math.PI/2,X.position.y=.008,h.add(X);let z=[0,1].map(()=>{let O=new yr(.82,.96,64),P=new Xe({color:16777215,transparent:!0,opacity:0,side:Ke,blending:Tn,depthWrite:!1}),q=new de(O,P);return q.rotation.x=-Math.PI/2,q.position.y=.012,q.visible=!1,h.add(q),{geo:O,mat:P,mesh:q}}),V=72,H=new Float32Array(V*3),G=new Float32Array(V*3),et=Array.from({length:V},()=>({angle:0,speed:0,upSpeed:0,radius:0,swirl:0,delay:0})),k=new Oe;k.setAttribute("position",new De(H,3)),k.setAttribute("color",new De(G,3));let nt=new us({size:.24,map:E,vertexColors:!0,transparent:!0,opacity:0,blending:Tn,depthWrite:!1,sizeAttenuation:!0}),at=new fr(k,nt);at.visible=!1,h.add(at);let dt=null,lt=null,Dt=[],K=[],rt=new Bt(8148223),St=.42;function ht(){for(let O of Dt)O.dispose();for(let O of K)O.dispose();Dt=[],K=[]}function Lt(){if(lt){h.remove(lt.group);for(let O of lt.disposables.geometries)O.dispose();for(let O of lt.disposables.materials)O.dispose();for(let O of lt.disposables.textures)O.dispose();lt=null}}function zt(O){n=An[O]?O:"obsidian";let P=An[n];l.toneMappingExposure=P.exposure,dt&&(dt.dispose(),dt=null),dt=Wg(l,n),h.environment=dt.texture,g.color.setHex(P.lights.ambient[0]),g.intensity=P.lights.ambient[1],v.color.setHex(P.lights.hemi[0]),v.groundColor.setHex(P.lights.hemi[1]),v.intensity=P.lights.hemi[2],m.color.setHex(P.lights.key[0]),m.intensity=P.lights.key[1],m.position.set(...P.lights.key[2]),f.color.setHex(P.lights.rim[0]),f.intensity=P.lights.rim[1],f.position.set(...P.lights.rim[2]),b.color.setHex(P.lights.accent[0]),b.intensity=P.lights.accent[1],b.position.set(...P.lights.accent[2]),ht();let q=[];for(let Rt=0;Rt<12;Rt++){let{colorTex:wt,bumpTex:ut}=kg(n,Rt+1,c);K.push(wt,ut),q.push(new _s({map:wt,bumpMap:ut,bumpScale:.018,roughness:P.die.roughness,metalness:P.die.metalness,clearcoat:P.die.clearcoat,clearcoatRoughness:P.die.clearcoatRoughness,envMapIntensity:P.die.envIntensity,emissive:new Bt(0),emissiveIntensity:0}))}q.push(new _s({color:P.die.bevelColor,roughness:P.die.bevelRoughness,metalness:P.die.bevelMetalness,clearcoat:P.die.clearcoat*.6,clearcoatRoughness:P.die.clearcoatRoughness,envMapIntensity:P.die.envIntensity*1.15})),Dt=q,_.material=Dt,Lt(),lt=Jg(n,c),h.add(lt.group),lt.runeOverlayMat&&(rt.copy(lt.runeOverlayMat.color),St=lt.runeOverlayMat.opacity),o?((o.face===12||o.face===1)&&yt(o.face===12),o.orbitStartRot=lt.orbitRingMesh?lt.orbitRingMesh.rotation.z:0):Nt(s)}function Nt(O){let P=An[n];u.position.copy(d),u.lookAt(p),m.intensity=P.lights.key[1],f.color.setHex(P.lights.rim[0]),f.intensity=P.lights.rim[1],b.color.setHex(P.lights.accent[0]),b.intensity=P.lights.accent[1];for(let q=0;q<12;q++)Dt[q]&&(Dt[q].emissive.setHex(0),Dt[q].emissiveIntensity=0);X.position.set(_.position.x,.008,_.position.z),O===12&&Dt[11]?(Dt[11].emissive.setHex(P.die.emissive12),Dt[11].emissiveIntensity=.22,I.color.setHex(P.fx.critSuccessColor),I.opacity=.24,X.scale.setScalar(1.05),lt?.runeOverlayMat&&(lt.runeOverlayMat.color.setHex(P.fx.critSuccessColor),lt.runeOverlayMat.opacity=Math.min(.76,St+.22))):O===1&&Dt[0]?(Dt[0].emissive.setHex(P.die.emissive1),Dt[0].emissiveIntensity=.26,I.color.setHex(P.fx.critFailColor),I.opacity=.2,X.scale.setScalar(.92),lt?.runeOverlayMat&&(lt.runeOverlayMat.color.setHex(P.fx.critFailColor),lt.runeOverlayMat.opacity=Math.min(.68,St+.16))):(I.opacity=0,lt?.runeOverlayMat&&(lt.runeOverlayMat.color.copy(rt),lt.runeOverlayMat.opacity=St));for(let q of z)q.mesh.visible=!1,q.mat.opacity=0;at.visible=!1,nt.opacity=0}function Jt(O,P,q){let Rt=Math.max(0,P-x.restY),wt=1+Rt*.28,ut=Math.max(.14,.58-Rt*.16);U.position.set(O,.002,q),U.scale.set(wt,wt,1),R.opacity=ut}function j(){r||l.render(h,u)}function ot(O,P){let q=Math.max(1,O),Rt=Math.max(1,P),wt=q/Rt;u.aspect=wt,u.fov=Za,u.updateProjectionMatrix();let ut=Math.tan(He.degToRad(Za)/2),Xt=ut*wt,re=Fg/2/Xt,Kt=Og/2/ut,Zt=Math.max(re,Kt);d.set(0,Zt*Math.sin(Nl),Zt*Math.cos(Nl)),u.position.copy(d),u.lookAt(p)}function w(){if(r)return;let O=i.clientWidth||400,P=i.clientHeight||600,q=Math.min(window.devicePixelRatio||1,2);l.setPixelRatio(q),l.setSize(O,P,!1),ot(O,P),j()}function At(){a!==null&&(cancelAnimationFrame(a),a=null)}function it(O){if(!o)return;let P=o;o=null,At(),s=P.face,_.position.set(P.endPos.x,x.restY,P.endPos.z),_.quaternion.copy(P.targetQuat),Jt(P.endPos.x,x.restY,P.endPos.z),Nt(P.plain?null:s),j(),P.resolve({face:s,skipped:O})}function yt(O){let P=An[n].fx,q=new Bt(O?P.critSuccessColor:P.critFailColor),Rt=new Bt(O?P.critSuccessSub:P.critFailSub),wt=new Bt;for(let ut=0;ut<V;ut++){let Xt=et[ut];Xt.angle=ut/V*Math.PI*2+(Math.random()-.5)*.4,Xt.speed=O?.65+Math.random()*1.35:.9+Math.random()*1.45,Xt.upSpeed=O?1.15+Math.random()*1.75:.12+Math.random()*.35,Xt.radius=.28+Math.random()*.35,Xt.swirl=(Math.random()>.5?1:-1)*(.9+Math.random()*1.4),Xt.delay=Math.random()*.16,wt.copy(q).lerp(Rt,Math.random()*.65),G[ut*3]=wt.r,G[ut*3+1]=wt.g,G[ut*3+2]=wt.b}k.attributes.color.needsUpdate=!0,nt.size=O?.25:.22}function ft(O,P){let{startPos:q,bounce1Pos:Rt,bounce2Pos:wt,endPos:ut}=O,Xt=x.restY,re=(x.circumRadius-Xt)*.52,Kt=O.tmpPos;if(P<.42){let Zt=P/.42;Kt.x=He.lerp(q.x,Rt.x,Zt),Kt.z=He.lerp(q.z,Rt.z,Zt);let te=He.lerp(q.y,Xt+re,Zt*Zt),Qt=Math.sin(Zt*Math.PI)*O.firstArc;Kt.y=te+Qt}else if(P<.72){let Zt=(P-.42)/.3,te=Ye(Zt);Kt.x=He.lerp(Rt.x,wt.x,te),Kt.z=He.lerp(Rt.z,wt.z,te),Kt.y=Xt+re*(1-Zt*.35)+Math.sin(Zt*Math.PI)*O.secondArc}else if(P<.88){let Zt=(P-.72)/.16,te=Ye(Zt);Kt.x=He.lerp(wt.x,ut.x,te*.85),Kt.z=He.lerp(wt.z,ut.z,te*.85),Kt.y=Xt+re*.65*(1-Zt)+Math.sin(Zt*Math.PI)*O.thirdArc}else{let Zt=(P-.88)/.12,te=Ye(Zt);Kt.x=He.lerp(He.lerp(wt.x,ut.x,.85),ut.x,te),Kt.z=He.lerp(He.lerp(wt.z,ut.z,.85),ut.z,te),Kt.y=Xt}return Kt}function Ft(O,P){let q=O.lateSpin?Math.pow(1-P,2.2):1-zg(P),Rt=P>=.92?0:1-Ye(P/.92),wt=-O.spinTotal*q,ut=-O.tumbleTotal*Rt,Xt=O.tmpQ1.setFromAxisAngle(O.rollAxis,wt),re=O.tmpQ2.setFromAxisAngle(O.tumbleAxis,ut);if(_.quaternion.copy(Xt).multiply(re).multiply(O.targetQuat),P>.88&&P<1){let Kt=(P-.88)/.12,Zt=Math.sin(Kt*Math.PI*2)*(1-Kt)*.065,te=O.tmpQ1.setFromAxisAngle(O.rollAxis,Zt);_.quaternion.premultiply(te)}O.fromQuat&&P<.3&&(O.tmpQ2.copy(O.fromQuat).slerp(_.quaternion,Ye(P/.3)),_.quaternion.copy(O.tmpQ2))}function Mt(O,P){let q=An[n],Rt=O.face===12,wt=O.face===1;if(!Rt&&!wt)return;let ut=Math.max(0,Math.min(1,P)),Xt=O.endPos.x,re=O.endPos.z;if(Rt){let Kt=Math.sin(Math.min(1,ut*1.25)*Math.PI),Zt=.24+Kt*.56;I.color.setHex(q.fx.critSuccessColor),I.opacity=Zt,X.position.set(Xt,.008,re),X.scale.setScalar(.8+Ye(ut)*.65),b.color.setHex(q.fx.critSuccessColor),b.intensity=q.lights.accent[1]+Kt*3.8,f.color.setHex(q.fx.critSuccessColor),f.intensity=q.lights.rim[1]+Kt*1.4,Dt[11]&&(Dt[11].emissive.setHex(q.die.emissive12),Dt[11].emissiveIntensity=.22+Kt*.72),lt?.runeOverlayMat&&(lt.runeOverlayMat.color.setHex(q.fx.critSuccessColor),lt.runeOverlayMat.opacity=Math.min(.95,St+.22+Kt*.45)),lt?.orbitRingMesh&&(lt.orbitRingMesh.rotation.z=O.orbitStartRot+Ye(ut)*Math.PI*.55),z.forEach((Qt,pe)=>{let Te=Math.max(0,Math.min(1,(ut-pe*.16)/.78));if(Te<=0||Te>=1){Qt.mesh.visible=!1;return}Qt.mesh.visible=!0,Qt.mesh.position.set(Xt,.014+pe*.004,re),Qt.mat.color.setHex(pe===0?q.fx.critSuccessColor:q.fx.critSuccessSub);let ge=.65+Ye(Te)*(2.15+pe*.35);Qt.mesh.scale.setScalar(ge),Qt.mat.opacity=(1-Te)*(1-Te)*(pe===0?.78:.5)}),at.visible=!0;let te=q.fx.particleCount;for(let Qt=0;Qt<V;Qt++){if(Qt>=te){H[Qt*3+1]=-99;continue}let pe=et[Qt],Te=Math.max(0,Math.min(1,(ut-pe.delay)/(1-pe.delay))),ge=pe.angle+Te*pe.swirl,Pe=pe.radius+Ye(Te)*pe.speed*1.35;H[Qt*3]=Xt+Math.cos(ge)*Pe,H[Qt*3+1]=.08+Ye(Te)*pe.upSpeed,H[Qt*3+2]=re+Math.sin(ge)*Pe}if(k.attributes.position.needsUpdate=!0,nt.opacity=Math.sin(ut*Math.PI)*.92,n==="obsidian"||n==="aether"){let Qt=Math.sin(ut*Math.PI)*.12;_.position.y=x.restY+Qt,Jt(Xt,_.position.y,re)}}else{let Kt=Math.max(0,1-ut/.42);if(Kt>0){let ge=Kt*Kt*.085;u.position.set(d.x+Math.sin(ut*62)*ge,d.y+Math.cos(ut*48)*ge*.55,d.z),u.lookAt(p)}else u.position.copy(d),u.lookAt(p);let Zt=Math.sin(Math.min(1,ut*1.15)*Math.PI),te=n==="velvet"&&ut<.35?.55+.45*Math.abs(Math.sin(ut*38)):n==="aether"&&ut<.4?Math.floor(ut*26)%2===0?.55:.95:1;m.intensity=q.lights.key[1]*(1-Zt*.48)*te,f.color.setHex(q.fx.critFailColor),f.intensity=q.lights.rim[1]+Zt*2.1,b.color.setHex(q.fx.critFailColor),b.intensity=q.lights.accent[1]+Zt*2.5,Dt[0]&&(Dt[0].emissive.setHex(q.die.emissive1),Dt[0].emissiveIntensity=.26+Zt*.65),I.color.setHex(q.fx.critFailColor),I.opacity=.2+Zt*.46,X.position.set(Xt,.008,re),X.scale.setScalar(1.35-Ye(ut)*.42),lt?.runeOverlayMat&&(lt.runeOverlayMat.color.setHex(q.fx.critFailColor),lt.runeOverlayMat.opacity=(St+.16+Zt*.35)*te);let Qt=z[0],pe=Math.min(1,ut/.72);pe<1?(Qt.mesh.visible=!0,Qt.mesh.position.set(Xt,.014,re),Qt.mat.color.setHex(q.fx.critFailColor),Qt.mesh.scale.setScalar(2.35-Ye(pe)*1.45),Qt.mat.opacity=Math.sin(pe*Math.PI)*.68):Qt.mesh.visible=!1,z[1].mesh.visible=!1,at.visible=!0;let Te=q.fx.particleCount;for(let ge=0;ge<V;ge++){if(ge>=Te){H[ge*3+1]=-99;continue}let Pe=et[ge],cn=Math.max(0,Math.min(1,(ut-Pe.delay)/(1-Pe.delay))),we=Pe.angle+cn*.25,Cn=Pe.radius+Ye(cn)*Pe.speed*1.55;H[ge*3]=Xt+Math.cos(we)*Cn,H[ge*3+1]=.06+Math.sin(cn*Math.PI)*Pe.upSpeed,H[ge*3+2]=re+Math.sin(we)*Cn}k.attributes.position.needsUpdate=!0,nt.opacity=Math.sin(ut*Math.PI)*.8}}function T(O){if(r||!o){a=null;return}let P=Math.max(0,O-o.startTime),q=Math.min(1,P/o.rollDuration),Rt=[ys,.72,Fl];for(;o.bounceIndex<Rt.length&&q>=Rt[o.bounceIndex];)e.onBounce?.(o.bounceIndex,o.face),o.bounceIndex+=1;if(q>=Fl&&!o.settled&&(o.settled=!0,e.onSettle?.(o.face)),q<1){let wt=ft(o,q);if(_.position.copy(wt),Ft(o,q),Jt(wt.x,wt.y,wt.z),o.lateSpin){let ut=q<ys?Math.sin(q/ys*Math.PI):0;_.scale.setScalar(1+o.tossScale*ut),o.bounceIndex>o.poolHits&&(o.poolHits=o.bounceIndex,bt=o.bounceIndex===1?1:.45),Tt(wt.x,wt.y-x.restY,wt.z,1/60)}}else if(_.position.set(o.endPos.x,x.restY,o.endPos.z),_.quaternion.copy(o.targetQuat),Jt(o.endPos.x,x.restY,o.endPos.z),o.fxDuration>0){let wt=P-o.rollDuration,ut=Math.min(1,wt/o.fxDuration);Mt(o,ut)}j(),P>=o.totalDuration?it(!1):a=requestAnimationFrame(T)}function y(O,P={}){if(r)return Promise.resolve({face:s,skipped:!0});let q=Bg(O);o&&it(!0);let Rt=typeof P.reducedMotion=="boolean"?P.reducedMotion:!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches),wt=new C(0,x.restY,0),ut=x.faceTargets[q-1].clone();if(Rt||P.instant)return s=q,_.position.copy(wt),_.quaternion.copy(ut),Jt(wt.x,x.restY,wt.z),Nt(P.plain?null:s),j(),Promise.resolve({face:q,skipped:!0});let Xt=!P.plain&&(q===12||q===1),re=P.duration??(Xt?1120:1200),Kt=Xt?900:0,Zt=(Math.random()-.5)*1.4,te,Qt,pe,Te=null;if(P.startPos){te=P.startPos.clone();let we=new C(te.x,0,te.z);if(we.length()<.35){let Cn=Math.random()*Math.PI*2;we.set(Math.cos(Cn),0,Math.sin(Cn))}else we.normalize();Te=we.clone().multiplyScalar(-1),Qt=new C(we.x*.3,x.restY,we.z*.3),pe=new C(we.x*.1,x.restY,we.z*.1)}else te=new C(-3.2,2.35+Math.random()*.35,-.75+Zt),Qt=new C(-.78+(Math.random()-.5)*.25,x.restY,.28+Zt*.22),pe=new C(-.18+(Math.random()-.5)*.14,x.restY,.06+Zt*.08);let ge=Te||new C().subVectors(wt,te).setY(0).normalize(),Pe=new C().crossVectors(new C(0,1,0),ge).normalize(),cn=new C().crossVectors(Pe,new C(.15,.98,.1)).normalize();return Xt&&yt(q===12),Nt(null),new Promise(we=>{o={face:q,plain:!!P.plain,startTime:performance.now(),bounceIndex:0,settled:!1,fromQuat:P.fromQuat||null,poolHits:0,rollDuration:re,fxDuration:Kt,totalDuration:re+Kt,startPos:te,bounce1Pos:Qt,bounce2Pos:pe,endPos:wt,targetQuat:ut,rollAxis:Pe,tumbleAxis:cn,spinTotal:Math.PI*(6.2+Math.random()*1.6),tumbleTotal:Math.PI*(3.4+Math.random()*1.2)*(Math.random()>.5?1:-1),orbitStartRot:lt?.orbitRingMesh?lt.orbitRingMesh.rotation.z:0,firstArc:P.startPos?P.tossHeight??.25:.95,secondArc:P.startPos?.36:.82,thirdArc:P.startPos?.06:.22,tossScale:P.startPos?P.tossScale??0:0,lateSpin:!!P.startPos,kicks:P.kicks||0,tmpPos:new C,tmpQ1:new Je,tmpQ2:new Je,resolve:we},a=requestAnimationFrame(T)})}let B=x.restY+1.25,Z=7,Q=null,$=null,bt=0,mt=new C,vt=new Je;function qt(){$!==null&&(cancelAnimationFrame($),$=null)}function st(){if(r)return!1;let O=performance.now();if(o){let q=(O-o.startTime)/o.rollDuration;if(!o.lateSpin||q>=ys)return!1;let Rt=o;o=null,At(),Q={pos:_.position.clone(),vel:new C,omega:new C,last:O,kicks:Rt.kicks,pop:0},$=requestAnimationFrame(Et),Rt.resolve({face:Rt.face,cancelled:!0})}Q||(Nt(null),Q={pos:_.position.clone(),vel:new C,omega:new C,last:O,kicks:0,pop:0},$=requestAnimationFrame(Et));let P=Q;return P.kicks+=1,P.pop=1,bt=Math.max(bt,.6),P.omega.set(Math.random()-.5,(Math.random()-.5)*.6,Math.random()-.5).normalize().multiplyScalar(17+Math.random()*5),!0}function Et(O){if(r||!Q){$=null;return}let P=Q,q=Math.min(.033,Math.max(.001,(O-P.last)/1e3));P.last=O,P.vel.x+=(-P.pos.x*170-P.vel.x*26)*q,P.vel.y+=((B-P.pos.y)*170-P.vel.y*26)*q,P.vel.z+=(-P.pos.z*170-P.vel.z*26)*q,P.pos.addScaledVector(P.vel,q);let Rt=P.omega.length();Rt>Z&&P.omega.multiplyScalar(Math.max(Z/Rt,Math.exp(-1.6*q))),Rt>1e-4&&(vt.setFromAxisAngle(mt.copy(P.omega).divideScalar(Rt),Rt*q),_.quaternion.premultiply(vt)),P.pop*=Math.exp(-14*q),_.scale.setScalar(1+P.pop*.1),_.position.copy(P.pos),Jt(P.pos.x,P.pos.y,P.pos.z),Tt(P.pos.x,P.pos.y-x.restY,P.pos.z,q),j(),$=requestAnimationFrame(Et)}function Ot(O,P={}){if(!Q)return y(O,P);let q=Q.pos.clone(),Rt=_.quaternion.clone(),wt=Q.kicks;return qt(),Q=null,_.scale.setScalar(1),y(O,{...P,startPos:q,fromQuat:Rt,kicks:wt}).then(ut=>({...ut,kicks:wt}))}function Ht(){if(!o||!o.lateSpin||!o.plain&&(o.face===1||o.face===12)||(performance.now()-o.startTime)/o.rollDuration<ys)return!1;let P=o;return P.settled||(P.settled=!0,e.onSettle?.(P.face)),it(!0),!0}function Tt(O,P,q,Rt){if(bt*=Math.exp(-9*Rt),P<=.03&&bt<.03){I.opacity=0;return}let wt=Math.min(1,Math.max(0,P)/2);I.color.setHex(An[n].lights.rim[0]),I.opacity=Math.min(.9,(P>.03?.46-.26*wt:0)+bt*.4),X.position.set(O,.008,q),X.scale.setScalar(.86*(1-.4*wt)+bt*.12)}let $t=new C,kt=new C,se=new C;function D(){let O=i.clientWidth||1,P=i.clientHeight||1;u.updateMatrixWorld(),se.setFromMatrixColumn(u.matrixWorld,0),$t.copy(_.position),kt.copy(_.position).addScaledVector(se,x.circumRadius*_.scale.x),$t.project(u),kt.project(u);let q=($t.x*.5+.5)*O,Rt=(-$t.y*.5+.5)*P,wt=(kt.x*.5+.5)*O;return{worldY:+(_.position.y-x.restY).toFixed(3),cx:+q.toFixed(1),cy:+Rt.toFixed(1),r:+Math.abs(wt-q).toFixed(1)}}function _t(O){r||!An[O]||O!==n&&(zt(O),j())}function Y(){o&&it(!0)}l.domElement.addEventListener("pointerdown",Y);function tt(){if(!r){o&&it(!0),r=!0,At(),qt(),Q=null,l.domElement.removeEventListener("pointerdown",Y),ht(),Lt(),x.geometry.dispose(),A.dispose(),R.dispose(),L.dispose(),M.dispose(),I.dispose(),E.dispose();for(let O of z)O.geo.dispose(),O.mat.dispose();k.dispose(),nt.dispose(),dt&&(dt.dispose(),dt=null),l.dispose(),l.domElement.parentNode===i&&i.removeChild(l.domElement)}}return zt(n),w(),{roll:y,kick:st,settle:Ot,skipToResult:Ht,probe:D,setTheme:_t,resize:w,dispose:tt}}var Ol=$e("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MUwpppRhTEIoITSKSQgphExKSqmVVEFIJaVSKgippFRKRqWllFLKIJRSUioVhFRKKqUAALADBwCwAwuh0JCVAEAeAABBiFKMMcaclFIpxpxzTkqpFGPOOSelZIwx55yTUjLGmHPOSSkdc84556SUjDnnnHNSSuecc845KaWUzjnnnJRSSgidc05KKaVzzjknAACowAEAIMBGkc0JRoIKDVkJAKQCABgcx7I0TdM8TxQ1SdI0z/M8UTRNTbI0zfM8TxRNk+d5niiKommqKs/zPFEURdNUVa4riqZpmqqqqmRZFEXRNFVVdWGapqmqquq6ME1RVFXVdV3IsmmqquvKMmzbNFXVdWUZqKqqyq4sA9dVVdeVZQEA4AkOAEAFNqyOcFI0FlhoyEoAIAMAgCAEIaUUQkophJRSCCmlEBIAADDgAAAQYEIZKDRkRQAQJwAAICSlgk5KJaGUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimlk1JKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllJJSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSSmllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUCgDQjXAA0H0woQwUGrISAEgFAACMUYoxCKnFViHEmHMSWmutQogx5yS0lGLPmHMQSmkttp4xxyCUklqLvZTOSUmttRh7Kh2jklJLMfbeSyklpdhi7L2nkEKOLcbYe88xpRZbq7H3XmNKsdUYY++99xhjq7HW3nvvMbZWa44FAGA2OABAJNiwOsJJ0VhgoSErAYCQAADCGKUYY8w555xzTkrJGHPOQQghhBBKKRlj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");var Bl=$e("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MUwpppRhTEIoITSKSQgphExKSqmVVEFIJaVSKgippFRKRqWllFLKIJRSUioVhFRKKqUAALADBwCwAwuh0JCVAEAeAABBiFKMMcaclFIpxpxzTkqpFGPOOSelZIwx55yTUjLGmHPOSSkdc84556SUjDnnnHNSSuecc845KaWUzjnnnJRSSgidc05KKaVzzjknAACowAEAIMBGkc0JRoIKDVkJAKQCABgcx7I0TdM8TxQ1SdI0z/M8UTRNTbI0zfM8TxRNk+d5niiKommqKs/zPFEURdNUVa4riqZpmqqqqmRZFEXRNFVVdWGapqmqquq6ME1RVFXVdV3IsmmqquvKMmzbNFXVdWUZqKqqyq4sA9dVVdeVZQEA4AkOAEAFNqyOcFI0FlhoyEoAIAMAgCAEIaUUQkophJRSCCmlEBIAADDgAAAQYEIZKDRkRQAQJwAAICSlgk5KJaGUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimlk1JKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllJJSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSSmllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUCgDQjXAA0H0woQwUGrISAEgFAACMUYoxCKnFViHEmHMSWmutQogx5yS0lGLPmHMQSmkttp4xxyCUklqLvZTOSUmttRh7Kh2jklJLMfbeSyklpdhi7L2nkEKOLcbYe88xpRZbq7H3XmNKsdUYY++99xhjq7HW3nvvMbZWa44FAGA2OABAJNiwOsJJ0VhgoSErAYCQAADCGKUYY8w555xzTkrJGHPOQQghhBBKKRlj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");var zl=$e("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MUwpppRhTEIoITSKSQgphExKSqmVVEFIJaVSKgippFRKRqWllFLKIJRSUioVhFRKKqUAALADBwCwAwuh0JCVAEAeAABBiFKMMcaclFIpxpxzTkqpFGPOOSelZIwx55yTUjLGmHPOSSkdc84556SUjDnnnHNSSuecc845KaWUzjnnnJRSSgidc05KKaVzzjknAACowAEAIMBGkc0JRoIKDVkJAKQCABgcx7I0TdM8TxQ1SdI0z/M8UTRNTbI0zfM8TxRNk+d5niiKommqKs/zPFEURdNUVa4riqZpmqqqqmRZFEXRNFVVdWGapqmqquq6ME1RVFXVdV3IsmmqquvKMmzbNFXVdWUZqKqqyq4sA9dVVdeVZQEA4AkOAEAFNqyOcFI0FlhoyEoAIAMAgCAEIaUUQkophJRSCCmlEBIAADDgAAAQYEIZKDRkRQAQJwAAICSlgk5KJaGUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimlk1JKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllJJSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSSmllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUCgDQjXAA0H0woQwUGrISAEgFAACMUYoxCKnFViHEmHMSWmutQogx5yS0lGLPmHMQSmkttp4xxyCUklqLvZTOSUmttRh7Kh2jklJLMfbeSyklpdhi7L2nkEKOLcbYe88xpRZbq7H3XmNKsdUYY++99xhjq7HW3nvvMbZWa44FAGA2OABAJNiwOsJJ0VhgoSErAYCQAADCGKUYY8w555xzTkrJGHPOQQghhBBKKRljzDkIIYQQQiklY845ByGEUEIopWTMOegghFBCKKWUzjkHHYQQQgmllJIx5yCEEEIJpZRSOucghBBCKKWEVEopnYMQQighhFJKSSmEEEIIoYRQUikphRBCCCGEUEJKJaUQQgghhBBKSKWklFIIIYQQQgillJRSCiWUEEIooaSSSimlhBBKCKGkVFIqqZQSQgglhJJKSimVVEooIYRSAADAgQMAQIARdJJRZRE2mnDhASg0ZCUAEAUAABkHHZSWG4CQctRahxyEFFsLkUMMWoydcoxBSilkkDHGpJWSQscYpNRiS6GDFHvPuZXUAgAAIAgACDABBAYICr4QAmIMAEAQIjNEQmEVLDAogwaHeQDwABEhEQAkJijSLi6gywAXdHHXgRCCEIQgFgdQQAIOTrjhiTc84QYn6BSVOhAAAAAAgAUAeAAAQCiAiIhmrsLiAiNDY4Ojw+MDRAAAAAAAsADgAwAACQEiIpq5CosLjAyNDY4Ojw+QAABAAAEAAAAAEEAAAgICAAAAAAABAAAAAgJPZ2dTAABAUQAAAAAAAKx+AAACAAAAoY0oQjArKyMgISsvLTEuLC67rKSyq7iotCQmJiwqIyUsKSwrwLOfp7K2JR8hJyYnJizCrL600C8Kwis9T4AyW7B8sDd7PVh5WOVTJvmUnzRVstwkn2zD06nm9//b+i8PrNCxYWJpPDnd35dt0RFTMDQey5Ab6/Ph5zGQvu86df/RqNEq9e6d/1WWCsTODgNjZ2eSyv44PICz87vvg0lmnVZVSval9OrwJ5skocEFvE6Z6DF0tZSoa5OLFPADWNvfMuIYt1VvUI/OdPfGoSbEzjQpp7PgyMrmXXrwfzhZP35atOucRlbj9JgrlG3xUBTE0A7DttARxXpARBi8AIT9d3najCGci5c+3GW663uSyOYOp2JvzFO/+I4CzNBvv0cbO7/4J3IdgHBI4Csgd1nZ2XpflEb/541umq6krpN/6d/I5v1N/G+tIgLMzG+nqo2d305TXgcgPIE/3BvQ9hA7u6KGHn737XA3y9Y6h2P2m1B3PNcJMwrEzm91jbzOb7XMYy7/ebeuixYkSuAd67XP83/TFP93l7quC8rk+5uikETH+f3tui4XrMxvH2/xOr/Vj6z6y7mOAEMwJDAvJUQHn9+JHq8xLlu9HddXaVNXnjMd8xiRBczOb5WOjaHfSunVBwYf/HEBr0cmvmQoksU44zzr0S4ztswni57ef/niU2oAvM5vRZ8bQ3+f0uuB5Qn8fAH9W9s8IaqGXn8cSyUu6FQlahLsKa3Y/13TjBOcK5rIxe/tV2wmsGwgkcse6y+GCWJ/s6U+3IZSaheOo3dIzmv+6Y+cdhfOD7cvVutGLmjcpfk5l18Ufx3cx+9+I79HL5JTDk588NHZbkkudJYOzYqe+hzG3bjcm0YyfL69vN/W5xy5PlUGW8+vqTjnzjk7LFvn2WMzEDlHKoeDy1Q4ziZlyAJNrMfn7je87RBX95tALl43EB+pnM/37ddQFXSJrU+wJXVg3T4OHVcWUlRvNxBrrMNg4YoVF3KeyO3X9SuvFRr9BhK5433/yKsEXd8Q4+UFlX3ORbl6+kRl2RfVZG1kXhyOGYz58Nfzv+vR09dPbmajN43O+rMrT0sOw/ls1Fils3P4020F9+vb8FsrSzdbt/fku4xRweClWRLkgAaQahyNnSLZdCxrHEAjBBAVjqGsqdN5dqvzp00Vl5sNX+zQ7ba1g2e4RjbmEgKUKu0er61BrPGpdXq6FNUV3HhDuimky0IEnphdr6s+BogDwCGRu73Nb3M9UK3dBLxoULTnaq7+p8T8YvSi3bb5/w72X/Wh03fit+ancza7e9Izm8/8IOLTqHcPo3AdF9oVR+5zmjjG+btz7/A66ptIQ0AX100gOXapbSNHuz6H6uabbwh0mlWID3HtNM7gIHt69W+KhkPzXIkJ2XPIquK8c6o5c62w3JAdj7JKAEodqMVklTNuFVkFlTMRCC6eyD0u68U2AANI5F7PXXcDEGwqiPFBkRWcUWFUnCHX+v9xu/D8aGl+NLDt7DaD6udu/qNpqqe7pIfmF++3hFe5+u7vnelz2T1xocLQ0ai4iwiPsP7X8HhHFTELBaK7dMnZUDtb9b5Eq0KoUSRzlIep4rS4ltt2OXCYS+Ic6PNpj0W6Y2q4N0x6/eb0/rHcEA+chfay/TxfxZppeLfuMmopbUVtrUswuNOgUqOa0gi4kCQXvsi9XafHjEEBQCL3cp0+5AkAuLgacKyUkav/3/+zeMgXv6+087vUTSqL+rvfeOV7r66H87mPPh376fMnWxYNnvelmF2sxkhVq9mGZuvxfXmePry+2BAW8TKpj7d9MXQBcO59uVS1pOkmKLcXko06MOShlMohBlgjvi6Hl64x7q37t2tud45jG6ZfZ6Hue72ClG/6oeneffyCwEpEP+JwmiFZhVoqAhCxAukCnsi9XfvHZAG0BK6J3Ot1/mISRBDhQn2CXXFVGP//pFGgUaM4P72/WdRbOifcrG0+te3d7T84Wl9fnPrXu3OfBn/0djhLzzYO1q2k2NPb7rmnkUnKmHN2Zp1CaBxKDifyUDn52kL+zOv/wFF0N7Lkk2kurCIOy0PYGMPvT/nHcaPjS2uecoXH0aax9nmd3NPNlP96qnK2ubkT+4lJedh1XDSPIWowfc6JSOWiRrGGhqhIIkKLPIiWAJ6YvZzjB+lAAodF7v0yfxEBADidueaF/T/Rvof9hi7E7a8Phx59Goa8Puvhg/HKbzJfzL885PVrjrYY7UeXuo+HX1yfPWlED9G4WTXkNV8IvcwdH6yNAGbOuhiz1gHH2zA7cHSA375bP35hZMQ0R9+dsNDJ329Zm3Q7N1VR+MfkhuOpX8m2vZa0pFKaZ+V8S3qU5sWdZ8cv1MG9AaFSWSAR0lgQEMBQFbbIvd+nNzhoCjgXZi/X6Q4OAAfXN99jm4LTfKb+TycFBRHOv77i0fOCYeFf41WnP/uD1Xuvto+/Hnf3WY++P+z+7r04S/af4tGo67di9kQcuhfdzyM/hUocxfm238cfs9eajs7ZTrFNp2hXXzxXw+PTv/F27cRI0TYz/hKjTLBZu+xMss0avUkHkt+PTaP1jLu0pptKcW+NxbJ77NZFxC3j8F3cuVijgISyzrGKrDKUQCpYKMzQ3pgZus8aDw/gX2MGez78YLO3cdlwqbt/elXTmaZqtknXAMTOOsMztOPR5vPf3+1W1/nB9CfNaIlfx9GSITpQH3/c1Optg1AAxNB67lpoAnZmft3Jxk5gTyYNjpZySm/KqBI+Pt9lx3zzidv3jRTs0G/n0tTQb78p1V48OV87ED6YT9m5X+TEE088MZ98WX/yuqHe57NxvnZ0AezOb0epZ+a3j0ejvVLcDwFCg/Vf+ViCG+/dfk98ard6RobvX2hObXnfXOTQb+dS385vP9V6CA6eCVgbtl/BHpFcKyVGSZseUWmGPFUF3MzdqfTfym9nLXtAD+AHwI+f+6RlpVBeDNHLFRyzi4FfLgalD8TMb8eDxMyP8Sz6gBz8oQOD7p0eiUUNM8+vX75AQUP9x8ZcmnfOxBO4b+MA7NJvPwU59NufwubafCkS5ODShv174bj8sv0ijlO/exH87Z5t8vkyGwDczI9HzTPz4zdoByBDoE+Aw58TWsQiqlM3zEwlSR3/p+4759fYPae263ZLAMzMj0eNmPnxGMQBAjT4ugEPfd4ufom8nVSK3so+m+U8hgZfc/Zs8NmeTADayIXX9LXDzy1afx3gkQtf5bHp5xb1v93BJfApvF77v4/c3L5vh3CIqqr6E+GE1d5PR1dc6ZPmEz6e0TMxV8Wv6xc/b0f/ncnD7APt8CGDYmJn8zBrR9FJ7NOUCyCnykQOOl8zyDWb98PhbDicTdky3ZQmOAupvU0vNwmbvr5lzvXGn9zXtz65+/HFDp2+5eS6H9q3f2fxdX06RNYL6fVUtsMx6vMIfLCN+ku4Gqw0xlDTDfebT4f7rXw6+HQgSgB+yI2X8ZGbSet1r6MMidx6az8zTgbd5zEuxuXk44vGkSvNZfmf6Le3X1vNXi4fhG37XX0R++hH6qnb/dXPRunNKSNu3X7XYaxE1MdhXOoy2awrVzrQ4dOM3/7WY+ecU4WcnWofILjz+7J0yDnDEghoJVjZgO5C3uYXdUgf/b63GlaHd0edGyNLj3BDqGk9G2uPER6famUxmSvqNmaFRViuwtIRd21CNOtELOcxyqrJdVwUCX6Y7dv++KaBFyscE7nLrX3NRYP+dQzAxRT8GIVxJUwJu5wiYsJe56C79PIxN6oXfaee8q3gezG6+PhsvTH671Y+7Ll1O7/t8nHJKYUk0XRc4ncOcCJTEcRPXB0CCWIGTXKjAyPw5ACIQwUAXbjDcdCvBUmqBEBnNh5/Gd/iQhLaax7vQT4EvuY82cbYsKICt4GkOEafHPo+irEeDFhzCZ7I3e/Tx24LWCaQmN2v85cxQPeR4Oi0aHil/j/FS53fPv1oN8dP/OXowrAP49Pyqbnzz8956rdyxzZ+t8n3z/135bhcolKvffHetKfk+zgP4gmtz5kwVrOcm2rxTHcrnV8k7bCObSN8xAxNKUgDGCo4xiHmsh4vQ/A5Z29ww6IEIz0+uZp3sEM8vBCqwxZDNeSpVlCKXN9QlWSFyvHjYbMCUV1IgusCfpjdXqcr3zjoroB8TORervs7DQHyB8BVTFe12JVSFVf/fzD76+UX1VGiVO8++fNnznu6f3Ydv/z76fNb/3v5DyvnOxpu1EqnhTpn0M45SZYk0qQ0ROU8c9zs42UEqqAt/+ZjTNbdKJoTQKoKdXkanQbkEoEZVKkCRkmN82ng3nFvLgov8zet2rCxwefbysxj8Ouv1MtNT/3zQAVexbsTwlLHCkHZhiAyXQcD+YGFFgiSBFbIPa/Tg0kQL2wSs9dr/zAEAPLBxbuDgMPk18b/E+r25YBvvz5fjZV6r3870+Gnx9Ov/H5L3zh9/rMPn9/DlvVur9hM50dj3Y9r18NrQ0JkmZXX589b/CVLCfVt7/sa22Q/EqWbELv38dLq7lb/fuLGv+Vq1fgDkKZNACBoX2hACC3RzsA01DTMO6SQKcZvlKlvyv9/S7wxg1ou6ZbMEOIoSpgm1hAiiafaRr0FN16R18grSqECxMwNHF6djYW48AA+NhD8DFUOoell53xnX/0i80+HT7jK7dBwAaxOXqoWOqiwhwdvgJnaPjV1eAtV4UtzjXW2SnL5VRe0TqmkVxrW2f57j7U1EnJQ3GH0mWUfiHePiXQEQnJZGiwEV3l6/E+VN8Zr9VJE8ODVhFAy+d/56c2nN5/ON5pUJZNfv73f9wE0YXmKs/m6owAV7QQ5eL9fQoGikTAdvx4mVdKUX/s3CKs5tDvnsszK5RPwZrqfAM1NjkKC5YNhxPOiVP7b9Tjnet9xHHG/b2R6e2fDihTZzXmSX7v5TdscKsrAgy+cniiKfDTP7qYDzXf97sztbmq/e3ZnvM7NB+u/zs3H5FxgU/B+ADxH12hRVMdj7GkqWNo5zsFcyE03YrvhhjLjEQG6mGUf6CuvEkQV6U3M4jf6yk1jAqw+Xsfalw7f7cE4DNW1qDyVf0XdmX6f/1+EPPL+4v76tx29fSbcu3wK6S+YLr53+cStee3K6naMphvjZczqdD6t7gGRqtokMKU7xwgMqH+duPGgeqz8QrlFd8WPd+o6/bV4IAWXa5+0Kjs34WXD5E5z5TkvexU9xobDOtAecsK04NMhPs/1TlnR42u9bghpON7zO1Ojx8oR27Ns/UYNEBaWrzNfRW1iToy6iFZ2AJ7I9Vf6icuPQQUpi9z0wl9x9QMAnEbNVc6N/zRRRMRTFy+2d+vZmv/cv31++qlbO3i8WnrfdwuPx3t2/5+HnvpBX3d/i9zS/V0LqIIEGEkjAVb+CFVrlR3ztzCOg+sQN3d7wi9Ig0kzmiQ6NMx7dB06Mb5cSfG3AbdzvUzg84XV1z+uF0GP4PZuasBhMSeKFaFia+7IrVnt4V0+7EHvvc4pqiWIxCO3XveoR7yWyG1PfZlrIwCQyO13/Y1rD8miSEh1cs3Vum7VOIxa1Vr9U0TcxYe7lwdPn382Lrz8p9Y+ujCb/8F/2njSJ/3tz76T/aunnH7DKNnX3eFc1nRZK22AIK53WatqB8vE4PzQ5JHPdi1o6hOyKaF6FWqPD0QOpJodyFGT8oXrKvWcTdpNEPr+cyLY8GvD1IP/H6G7e4bsRJDW4cY21dxyw3NJbil6DXHEXLn6DR8fgU+7U7qhiCyf6pbKMsgmrkAAT2dnUwAAAI4AAAAAAACsfgAAAwAAAOo+AU1TJCcqLi4vLSglJCssKispJCMpKisvKi0mIyosKyq7uSQlKizCKikrKSsrLiQkIiUjJCsrKTAswcElJCQpKSskJi0oJSgtJyklJCIiIicvKikpKi60zC/fhZb5hbLYhQcvAI+t0ux8SVU4ZMU+ZPeOnhgcxWOZxwC8zu34/C9z+yjnAj+A4w1Q8NdfX45GRkrfJ6qdSngeqA3L6sU1lwG80C/HyOp8MAMe2BR83UCvbF0eBUnqsiG5h8h57fwLG8od5cHJ8//X6wLc1N3Hoz+GnvQT+eZDZmbCYQLru3oo0ZI6wReLze/u1A3jen/Ff3e/q+/133UBvNLdx3x+DN2dx/zmX+2hJbBwsNRMf9QRp6mbHFKlqg/Z1w7j9TbfOt9vpx45FbTKXQ35K3NXCutBCsIA3gDRD5dXGiXJLn1HFTRj3vOWDTFv11eOb80c490XToYIrMxvH+/Y1/ntNMbV/rHckeAwgS3X0gn+RzdEk7rji+6mK8rTsb44tTH+oXECrNBvlaKt8/dV2Ny/6EbA4QDevtXXSntkSiI5gdPxfq/FBpn//57/C7zMzTH8VvnNRMXeOEmAHIAPGvpkNYwbUU6iIVZamYavz1nYFwGsym8Gy6/yG+HAhQfw+IBIeDdKVMs30tLzyzjkj9sXn5myshG8zseXS838cip2gR/8oQGm2jlRiirKsJzOe00E7cZTGnqTXTo2noz9X7oArMxvH2NkZn6rpeoADkPwfwCWcBgrRZPI/h0XK9NsvntR97HWtmSfdfv3fAKszm/UJK/zGyHWAzsEX97A44VuQsXQKnthbpxiLUnH7r7Se5xX2eCWUgXEzm9/oxIzv/0NrYdw8BBA8M8dTzHUVCue2Dz58/3ezTuKHacbS76/b+4FvMxv9ODU+a3WwgM/+CiBwv+m9qZVKcpyLbPqxN2pk19P3q7Ub2/MxQLMyu3r+C9zXRzfwwN4RgeRlgOaqxyMpOmEj1Pm2dsbQjt6aRq8zu0D2ZW5KRjr4cHPATlBWipalGJSx/m9e1YxBr3oxvIIAMTM3d/Axcrdr+T04cF7Ak/vr1Zpgtwne+1OT230i43+3Rf+nTf6dx4M5NLdr+pe5+6/X10P4QAeAlii9WljPlHjkCY6fz2+mx3Hr3a2g5NfN3UGzNDdb8qfmd9+Q/CAwMG/LOA6j0yfoXidfJ39m8un/oW4TcaJU2b3hbVtRrzO3Xngt8yPxyAe2IP/GsC+OmYvIlImCX9V/U2xWCze/NT/UztMN9oTQvn9O7UHtMxvf0Npmd/+hmLfvCoBgYMpDmMQWx166PnVIurOcbwdz8nOJ3XWaIwIxMrdx6hrld/+HYILCAzBXybwlpNa81QTrTGbVEOD+kzzarzlWzjG0fn6zlkJxMbdv6W3Inf/OfQ8PPg+QIWnlRwJoECB5Dr5GobOr6+heH11OALEzG8/1bzKb38lUX0JBgxOTc4VZg4Mo6MmzfuHkhCXdG4XCczO3UeNtMzd36xW//8cIpgC8Lt3UkPY/e+/b2Jrww0zv//727XbcMMxAcTOb/9ZoGV+/HMODwgc/Cbw9unNoiJm5Pqc6+zXXJ5zhzXezp2N374dPJlY1MxvPxVe5rf/LLE+hIPPAH5OqZkVr0/r/36azf233YNxq/vMPhvH5n0fK7zI3d+DHyu//QbsAYGDnwM2vip1BUwlZXzx9f2lTvzq9d/45ccK/t2nAnrI5W76bTb/zURfB2mWE7nETX4Z/6Ohz5N0qvqgfL70/3tSbyyKV0pfpk9EdOSHr4M0LrU6O+f9ze/zrCd9cnJXL21YMAqmB3Nu80j2HTod1a67Oel6ZBiHUaSYJqQYUg43R2qP1IS6iDBevj3ehnJmkSoHRy7FbwEw6svtEDHlWS6oslwPnBPNqeOz9L+ep+c+q7fGy7cHR553RyeBFaMVOdxZUrA+3/h8HdF5Noe7hirB5fONr9/QJwe2yE3v+PXhAv0XWOT6j/KJ/CGSv0rgw6JTybsusSutuK5O/6VzFqt6zPNRu6n9z6Gb3u5PLt+ekq7GIT79JC4/6M833vW70cWDgmKhldLkuiAvxVKWZcmGDS7H9ddFDNJawdcv0szxgfftcYzT84tkQJQPDmiywKkuIFaVWSdXiRN0w2F0dmSM1G6FlcL3zlWHur7dsujV1Tmmj4RAiTiX15IVONYRqZ+YqGnjb4WShEr4SQrRK+SJAKzM7YTcy1yb6/eABAzeAH3zHRkZKkROUzzLuWUkjEIMDq0wALzOQ4D/Ol8FMb8zlgA5+GO7hx3yyuN0vZRGgc/6lnna+rP1uS7c1G+nZ5yZ+u301jGvzA8BCoNz1l0jwdGoZWTx5Ys//+yGKObpvOnA6KrUzi+fn22dv2+NuoAe/CUg5K9Zs2bEq0oPcuxwteVq3fJlh3ch6sXMF7/XApLIFe/zG9sFug0kcuV7/+rVAdlGio9C4UyVvPxn1lZwKK3V6vQn4pu738nR/5GXqvHL96f7hseqNy6c3n822nJ19DDm4T29Xp99vbEQPTvfHddXl9fpbsw57S5IVPlz1p1n+5wQiWtoAgnSjAozFoDoDuFUx8zhA5+Nx3zvfXmaxFEya7/vfl8RLNDx0c/tXVPj9hNzh/+uUvvpfHg88/POR9NHUSQUSLLDcU3frhSlvji6cg8rTZJQCm3grquTPksFvM7fodoU+jun1AN68A/g5Hujqoi3IP5K5oSX5TL7fXsyLiM2msxO0JontMzf9328Mr+Vd0aLPwLkg6PP5yj2dwc/B78erJJilqzP8d2mu3t38Cu00N+CtoX+qkhcQHkCz3cgyRLioygS+mw6nz2Xie7TST5RUlzPW+vdY7oJpNDf+WhO5+981eb+V0DgoEYY9vDNzSMFSUnHY7tqt6mlYcPgj+xs5ACszGO8417noXN8B4g0+DaA/2umq6ihHQ43pOtxv4dfby9i9mtDOfe/5noAtNBvx6s3dn6rpl4PcALw1oEbhRRRNVVSUId/528me+3d8D/7/jmf1KiNFrTQb0Wf80J/X3mOPnAOA/iHgNY2JZCtXj2vt/Mh13f/kSbFTHbFNXp/Hf4e7gG0zq8Hyif0d6LsAg8Y/AHQ+hykKGRnv+pXa1j1tf8bSTQpqSa0zq2i/uv8Uih74AffAIPkNKvtWSaRqxQtgaisF7FQk/xPsQC0zjXhudf5fVAUlLcpegDHB+HsVW4FDQXYwP6vS7CsFKoCrM6trn7rXJPmemAGBx8BNlrvSVMRCi5QjZ0C3e/K2ldUpZSiALzOL/VJ6/xSKcxfx0Xfe3hwjr9yHqQuFiNlXvTFKxF377MCtM4v1UHrXJN0PSAHcAB83iP8kCpmLriV0/A/baISeoMQxPgEvNBVbPwVukE8Z35qvQVsSKDTZhybUnXdPSPSUbbTTXy6KTaH6NfWWu4eLsTKb+dHEzO/nR9Z+XaADMGZ9PlttFa11z0mp5eCqIp7/5kUdz4Zb86tngHEzG/URl/n7ysVD+jBqwB/XuurXlEoKMplHBqrQ9PunBO9qC/2e3gyCuzSbx+lI5d++xiy6qfVFEAWAqi6VEPX/t/fpu7KgoKCgoI6G95/YxLRjuM8v7+yAeTQj4diY+jH38HqAzsE8JBA2ALBoiKexvA7TpMj2aly8uTJ+42vx/fv3p0A+sgV3+2t4wNhGUhNdZHL3u0nsgfi4yCKYx9nnHE8LurTad6dOJQ+fEb0E54xXPr4u9wfOLwdbcZj38O7ErNwf+rv/CXZ/uzq7nzc/LkfDff7o/b2gR6OuWXEII3lUV5ORjQ/DrPAiSbIbXIOK/5WJbbz73+ZTaUd+yX3Lps+5zA2T0iNh6bZ24dSFLWcvud7vkEyaLivzbureWzs9GwqY3Dkg2WNNV/jWBpezg5t7BxjFAzSUuq8mVLDrX/wZASDBJbI1e/pXvlBYNmK0CVy/at/YjjAciCeXKf6VU4rTnalVa34/288Fj+MPh5c9HK5ePpv70ivb79d0tXTmX/ws9863/ro2DOrF12d//Dzq2HD+qbYSb+cpm5SJk1CzZkcmR44RTlS73pyiKtIXA45U67Zzjak9djgl/oRhBTzmpBsfY/IeJ+pWp1fTMdujioQnKChdi4uksNJPefesXRwx6EyuBFRopn857iaTtyhKSZx5bmVfuEZGPnYFpVAIjAIFACs0C+nRex8UCz26j9YDNiAAcz/+7yhONolDVRVrjo4p5SGq1QLtM4vR0LsfDBcXEACBt8An9vX18VVvN0tV6Zae+ial+USTwcVtM4vp+WZ+Vv94sIDeBkQeZ4rMzN0znqRVV7ek4eqVZdorXcRxMpvx0Bm5ofWHQccgyUgo/UVYobo5vPe/402f983tdHm89zlHv9RNw/c0m9/s3JLv/1NreKdwIVgeNZcEKLw4LtsGL/OTY/ZF/shgWaY75eTLbTMb6bVeZnfTirHAwJBAt8SaHH2dS6qpE5SR9vlBcXQ7475+may5rw79iK8zG/0kFb5jaLaA2Aw2AK0s4by3jxZ0SrnsqpzoYrnl8rN5V3UzC+n8Mz88kFj/jVTJBnIAcT4m6Adm0nuxETr8NDubhLGphevBbzOr9/p1s4vR7IusDAEUAbw3YCETEmFtFf7JPgyVfG69ySHSuSb1xTqlPh7DazQbxX0ts6v343Yr76wAodAUQDX5cYatI4pCVan3uSTI373DX2dJwCszG80xSnzm4FRVXlPHmzt7PVqZ9ZvZL3vGNZ0NpZxYhAJIe8CtM5jQnZlHi/kZAkcvD6b8qgdRr48SzKNP7Jqx1Vq7J0YGn7p/3QcF7xKVvx95VXp7n+KqL62WmQmOlijTy+lqm+q/d/mmX/nG264Yebf3fnffY3+A6xI97/5+CLdP3So/ljoQ3iw3K6N6zhe46RxeOO3TbYnOzv5+XaMALTKzTH9K3J3yGjlAsIERsiNLXdKmqR4w+tOr6j/bN5tPtDKzmfkH18jvMp1cfaq3L5448IDeNSBi9Wam0qpYewth+qqK9TSn5W4jC82AcTKTUH1q1x7q3bhARyNAYK1+0JnRHUzImndN8p0XfN0S5xuKbTK7sx1rFxXVFxADqAEHOqfB19RGJrOSR1Kkx2DcyVrHjK0ynXN6Fm59vi0Cw/gCHBwsXxxQaPHaqtJlikhV49ZyX0JtMr1kfSsXHvXuIAcQAnIM85RREV1uq9Z9lwnvFgUJSghD7zITeX4s3JX+HwXkANoAV4uPNBT08Xor2WrTW/dGtTaLw2xuu1GEazOL9YibpnfqgfxEUI++J8BOu2iqGpVVVX1yHI5DOs3tebV//Y0vCyP/IanSzQAvMpvVU3XzN8h0x4ebAdsvVsZiUtUclksKOZvb088Gb992zNtuvPbdTIOtM6vnwkzc00b34UTOAGwJSvTHVZhlTrehvzWm9yzX3v7/cLJ3Kk3IwjEzi8Hxez8UlU8ADtYNsA+vyyW6ZLR1QqykrOz5vrvS6dn592fL+cNCcTMb+UZGyt/36fiAOYxgMcAW29ViyKGnLDRS6K6dVx7T10b9WW9Xlt2BdTMNen9M3OrG98FdgKrCzAmCfT0ikpWaR/jbiiLKaq+7kbjt6FT1+v+R/37UQFPZ2dTAABA1QAAAAAAAKx+AAAEAAAAxJgTRT4rKyMmJykpIycrMSksLCoqISQqL7wsLC6/trMlJicpKiYlKiu+JScjKiwrvLstKCu2LCkpLCcqu6uuJyowwczM3/kMYubvfAYOYA/gUQDj75k+E/F+3xt+ZUFBrpZGYqOO3Uat/f72zwDEzKOqrnUeo8b3wHzwU4AwnvKZWWkvDddNPaIqKE42Yr/x0Xy59kxy2lcF1MxDx+xVebzvXH1ADh4B2r8qSbYf3/S5Ih3UIL6iIqXKMQK8zO1D9MvcPsB6YA9+ugEe/mGmo2RLkwva6YBcp+SgGsQkJutcAMzOrUL3ZW6FFQ/IwSuAfxeHGhpF4gLKogYniXK37+/IyJbfLs1jArzQL56kmJnfjkdxALCDJYDlQw3iGPvvf0UWRQWKau+ep1Pw929/t1kWtMz3HSRmHhNyHpAJvBoQX/WLatRLmXVOed9W+YLrgr1lpbHey/V1O128zLVpeWaujbRdePAXAQyRZLQodR09e0mzSrlZxlu3qkqxCszOobZ9ofMAzwM/eJTAVWOTqInkJY1SiBw64eR8urX/dkq3Py8jAeTS3W/o1s7dv1PWzMxtAeRg/scIlfKlYmrvnslH4+Cm+u5F/+Ama9O24zvk1PtfnZp6/+dQO0DqYCuBQZ9MUk6WYWyYaVfjOM7zeBzHcdz336lxt+GGmRLXBhsm1NDdeY6Nnbu/V9f8+yEACAe7PYKqzgXXTU7Gd9/eneNlafD12/TJzgDEyt3vkYuVu49HTh8QigG8OxIM+ZPkAaZKNF4bLzatXL14XXHUvzP6X8wbCcTIRc/9FrliyL756KEHIDwE6321crSkDk/d0FVVLK5MkokrY1+op+6TveYAvMxvNdQt81stYvO/iTUhMATXW6VQnI+6GMxlU7tj2qFTdGKM8dRb4zUkvMxvNeDV+e2A1AXk4BNQ88KgRErCqqvxMmhuez0K8veOr52f+X45/hsixMpvB8CrfPLY4uEB/AacG/JSg6ihKVialThlYkRZSbxdvM5vNJDW+c0Y4gICOID/G8D777yECBUMmis7MyyV14YNRjQs3MwPVTuv82M8POZnJpkJ9ODdl15q9M0f2TDZ64zdvvbj+yQf0vndBg0AxMxv5s37Or+dRa8LyBB8zsAZj2atbvB5ie7G9XF5PymW1Cd2aN9v62QMtV/zyAGSyHWv9GUzgnzdQCPXv9Pp2TVVy+OHxIp7NPJxKS/329tFz73PQtq5Mef5/18eLnrhVHt6pPv1s2H4kTtZ73XeJNn9Jqbx9yQdzk93+ZKxDp53gy/zdfulVW3XJHui3CZMYa8HKsjlEUiyfSYhnsz2c+vEGJR8OyjESGkkB5tD6U5nyygPCBFW53L/BK/fSPMawvsUG8dj27vQz/VrL6GI4pkVI4y8MlFYMgyt6X0ZUkMjNSqvIx8lNJFAArzOtZHcDf0SKy4I8MGjDnywsDWVqIpXK7vvxqOqG9lIUi+Yj1wuPjZtG2oBDNtdJdO79tt5ljaN7WUrWyAH2zWM/uRToFm+PxsFteV76xmj7nPv5Ptz7xbM0N2h87fObx+v1Myt3utaBHAClytT5NNOkzS1wzSH/a6JjGva45Wi/lile1ATmshF7+lrtg/obtAKufxrvtvxMQL1qUTMPk6FAtOh5pMPicOEc5N/+hTB3fDn96R5idPOnv/f3wYbL4KvTnPvdoq9gdXVuLhwWUe37m4O56vzWA/bh1W665BUWg2b0IgmrJSOq3Hj0KWMDGVtz65ltf430l3NBEOcOqEprkpjRJlyx9RZDYPaof3y608url7sTXc+HOMfnUf7vPbb/uPIctxIxCCO6V5SBbF/nDXT0igiclzZPrRvIKltEKNBLAC+yBWfy6WXB5X8BvmQK57L49cnrbfGN6KounhXauxKi1Zn/2PfOL+Wrhe0zxKXkdfhnUdfGLP5by9CPPMfjzP86IvNf9myc6Gf4oK3tZKlWUl8uT8E9XjWc84pT2LMnGvZ13QSDYAy+kTLcr8VjirZyhyP5vTJUcfY/M63b6qS26TfYTodyPd3x3edYyHJE9Mrbj+EsUnhIiQp1Bg/qDcb3lbbs9rvI0oyYhLc7IggZNYyEC5cALbI9e/9F1cLuIFErnnvX79owIZQdZn4xjE1h+I6v/z0tCkfU+jl94u12fuS9PU9dtrZo9OLZ3+Z330l+uPo+N9z4focZ7MXsy239mM+nZekPdyiE/4l0yE1FI3jhKNAu9Q9O+TUuDyAkQ91M07asQxp2zsg4BqHGN2Xr/G9eOh3HrXD247Taf45fCwjIkSmzuM65whJRUVU8OsiizBuFdX7Ys1LoYTFDfNbokLGSKIACasArM4vR69b6NeKgYcBg5cDCN4J0CKRTJmCNAXJY+R7dW8lBrN4AaTOr+eKFvplobiABAz+bANr1rcveaVHj6dlckpurnGEBsWwdksAtNI1dfQr3QJqD+jBKmA03IcWvURdn73dyS5rdnvDo1yTFPa17vsENN9FQC/fRYPWGg8ZEQjwwXdehjv5DXlS76Idj2MzSWJfRlDvv/u+8C8U2+7Yethu6sHKvgc9GHTDxJgsqOy6WJBdzWa5Gu6+5m4uZ9D5s9+TXwLUzifzlhr6MSlsmxwCIClYkmEHOUY7G9dNopKa7W76NVkOH+7Uj7zMbx7Ats6PGVvzuycjEARIQZ/LejWenDsKzvcO5eA/U2Eo2Qi0zm8F0tj5+Gw1P7my7QCBg7XGfW5oqMTbRrlM4l8rJp0n7Hgw3EadNhm8zG9nkU2d335Sx7xZAuzBNon9d5PLYrGMzEmTRm3ZT8xu30xvEG27N7sAUsiFT3cX4w/k5QviRC5+x7tnP5A/ftgiV07VRCUcSq/0n/Cvvfv82ObgtjBd6mi3Oh+PFgb3w5dPd//71y5e/OZk7dHZ9WXDVyM9ajSNLC3PeR/6hOznYmlZQofbkEg2CWqHd3mURzlQjnz12Be3+ZQ64yMs0b3rHRM3qRJpOkocj6OUsEK4pZU2axheixgIDvZzpab2uz1jHg+3e+FkSCkX2r6tLIRaYNBhfYRyWWnSL/SvdJ6WLTGORXXbF7TOL9TP2zq/UDOOEx68BOxL1hCtOKcoYnZ0X8So4Z9XNFR+VQK0zm809KzMJxN5XIABg7cN7NhY6kbxFY1keb8368HfNoUR3F33NQK0zm8UKqvzmzGt+VLeESAHUKalvAhfTOq2MHT0yalGmlYlIqzOL5SKlTm829kvLdADewDtrux/B22eXRZJO0WpC5Kyvatjd0Dj/40/eszSb/9OzQz99p9TbE7GbgEyAUjq+Q5BN1KQn0/KggI35/TmzK1+e+M/JlMzvM5vf7PcQr/9+0rU9+8CCSEYvNccOYztez2/hlKSyOsrscrr28577p5QAJrIVR/jJ7s+2pKrn8gkctXH+DVXn4l1Gaj4cMx3bmjiXoU5fr+cii0sYxOyFImw7B0XYeMraeXttfNbnv1tv719tz07/j+/iE0R2RbhwnQ3k8NoxkKiw3TCRNGhRsWyNHHO+Zk7Hj+bvOw5O0W/CCfjPZgNnVW+Yk/Y8y4uPztndOh/VE46RtTXzOHscb3mPYYIo/O3k9V65OQ645t++zg/mV3Zw/E1kjHG4c4nGXytlTY26aA4xhu0U2AJdsg1r/mtV4vq0d0quBO58TXrq0AXnUd3q1ZxHXu2+bapFRxKmKqlOv2R3v+TOlelVZVOZ/OPv99eH826fv3B9FO8uvPs4vrIp4eDb09/0OTR4eDocHi9d3/U9qjqAeV75O4p9/pRig2JIEVVyDNBAzqNm51TE/HSMMUTOebQwSHbPOSlkqqUARidb+lwvNHTrX+8Pd9OfC1eDx06ZDm+/r1YuFCv1fFImMejuexlV1aOEaW4+mgjYMSLBazQr8d0W+nXhXE8oHzwYAbuvo9aJ10qVaLOOg85Zim3NsnRsRfSmGzeb6f8ArzMY77jv87f8Q5rp0dI4An0Nb1Spe97Y/NebNbfza9G+fXLybm1Ng+0zt+BJ6/z69pbD5wGPwAbVLkjNyKi1ykWNMlBVfAJNr9kltLVXi//cSpakshNz/Or1xqwgURueW31VYBAsXSDMDm5uG70pSw4FF9x9f/3v5fku76j1/2nouR4/Gq7cdo/PdW/Z/QPF7IuHPPburw9258/OsQh1uNuvJyHzVIbFXmJy+F2g+1qr3mTQauqQdBWR425OLmhWQcCjlws937eiJ4Ld6plAnI5gbBs83ecOux2PO9p97MuL6JKCI/aYaWRUv+KERfMDDWie8yO3Y3uHYyifu/UFoqcSEzJXZSKCwHM0C9Ii9e5ioxvnvX7vgGhEOT0etStlCjrVpTUyu5f7mnf3Szz7xf3PIewANxMhAxfJlYjHCBw8AHQg0Mbi6gZJ3zTVK/m3nbnUVo33yj/n717NtwDzFBsls5Q6izsgT34pwN77LuZOuCVhrc0E3UU1ZHP431s/pmh0/H/+AEs4a7GmHy7g6SpV4oyQzIO7pLOSkIRSdMkxj5G64z75Ynd7XbL88Xz+XyeBuzS7hhdS5eHzMojF/DgnLfj24qwfqn93ilduE4fMn9uUNLmOv/0ACTZTU2w2G7OlJjRXJIgB9OXKqQFLr9Av33BTYGmoJ0tL2a2j4Pv+h1SALq4DWbx00FAXg+0i9lglz8fFYQVPD9krHI8OiwPy6NotyXLLqTm6jJNJyyhFG/6WuZpJ0lymJ+fK1RioBPNGMa6jXHjdzBm4OXZyGYsijSRglTbBUWnWI85Rw6xe6Z79mDhnMu9ePvyZS6MdXJjVD+vb4Pj8WSvfktTcM7EOecUC8415G/fvoXj4cP49q2sjSez8LIDK54cAzs93zqswycfPi87tHPXfOMRSCur4gZjdQBZEQJE+PYNyAKeyMV397X5DwQHvIdc+HR7sj9gOSSwq9NRVGVcx+ynufgyuf6X0Z2VrI1RN459kLzp+WODCzsvvbx4e/H4wezU0TB7xfgkjQZxzJjGPg0S34LbjVLlFAOYc3rMvSADl+dOeo5+DUz3+/ET1lhbWv1ObTLd0wWyBOkC7gCR8Wlw4FAlsnpskqjjswlPym14RmejixLWQr991cgaGyeLj6+uwF2fYR4fAjsDLgaWmHVv8xXjiIQNx8Zseuldh+ducODg41S/3qp4Pmk99A6lL/6fEKmSvD3IervX5fXt8tTaevRxKlLcNLv7ORns+Hvqyqef2H8+aoc6aLiwa1RWsBl2IKdrOSQdkPO6dkJuIQtBlvjqiJs1builcG/9Q7jDQWXKxs8CzbEh74UTd7/c63t5Q22t4t1NfqGZP19fQ9/Kf5q7ZUWywUbXuN1JjWBtOY7ochlpScUQwQLMzEGwjZ1DjV8fkIN/BRQSeD5tqkTMe/48d1NWN0ldxelU/VsaogHMzt2/r27t3P29curfjltwCPqlZUfCFbdJx+aXX375TNutaDXH9O30ywSsym/HVM/KbzWkHtAh+KcBHlMjvCE7naX5dBTo3172y7100wZf3Py+n1H/fa7iVQG6yBUf6S7GEfAFCrnwVS7GEWRvxPgUlOX74VXoVpDrUHr9n748o5qj3u95e/3qb1PuXa4/Pk5em0927Q2qt79uHHu8sP7LX+27evHd+eD2oUvLVVZZpb1FTlLxzh8+FDtLhZFUSdRLPrLkbzc9jNULzb8Hi+MmOsdStQUlp+nSIOvuKZPbDyEZ1nqRPZ7g8PHcD9u4MZ8dYR1LU62ucOsSU7SLMUE+BEW84IqGNSzcFI6dD2VDM6YpZ6vKtQ0j0CcCT2dnUwAEewYBAAAAAACsfgAABQAAAO4L4mYlwSclJCMpLCwlKiwquiUkJSglKiq9r8kkISUlISMiKiwsvLKtq7bIdR/93bcH8AXnRK579W9dHsAPOPmYAlNXc+YzcS8eUwGK6/pP/zb18Pvg+2tz/WLop+eyxNdBS5D0998O2jMf1wda7k2VbhJuui9NJXXWefvb5GNiL/taqZJZvv8p9x7O/OQ4J7b6+K/PcGrHwZ9Yc4XZM8kFbuSseA41kmkej9l+OJztFcnfEHa1d+w49OcjhNU0vExzx/p2yunau+uZdqRH7i4hqgPRXT4VpUjH8Jy+QXFbRQk+t70K1y5AUQC00C9Hldf55VjjATn4MYDl/betGpbp3m6lqqqG6WK5zXFasBxvSwTMzq/10y30y6rqATmA570BB9a+8US1rGpJOwuttEUYI4p6wrIAzM6vxSJ2fqkPXGAP4DkADyf0Gy9CJFnnFMVqrhvI0KtBkNwFvM61Sn8M/VIsPMCDL68F1qXsrtKDTycFn7KqcxJrrIIWTRW8zkMFv4Y+YrMH9OBlD7B05R94EvFeCYRzDtkXL5r7x9L9HtsHcqMfARzZXVHtIPvtmECd05GAMA2G9Y/SI+f5enug2BQUFIupb5JnhKB74ombtgcA1ND3reV2vq8y5rlvvFsE9mDz0mcdlzmdKjnZZaoLLkixdYJ7loTm6UPNnALUzg8R9HV+yBj2je9HCBBwMGvHUmtlddhL1/tI/pQ+Ralvc6oBtNCvx6ox9Fcg1QeBg5cLaOuWKSoSvYa/pyqryyajffp+yi5F/rmfveYV3MpvdSEz82PMRR/QgELwIYCBQ8vyiaEat3o9/+aQVbPTzDfzY6RjBrNJVirUzq/Hqq3zG1mtfda6tSA1gXsyT1Jls582BXKUM8/Y/DeI6+vh6zydmSQSyTWft82v2hOWFho0cuXH7esXBeLawNWniNK7rruoYjiUXqtPP9HS8ut/Of/SueB7tza1Wth5sd40/6HyzPiYgrPr+82PXowdeXF9HaNDDG81skzZZ0zcPRWQUjg7uz6Ub0yaJpMWDR/JtbtbI+Vm43yMAqiTP9I+sjy3MxJwKmInY+pjhHTo3be3n8e67kHDerFWdurUR1XHuA8KzfVIJa0bUsHqrBgxOrYrbeF5aeGGUUvCZ+UxMQjU0C/V0df5pfDgATn4MQcYOak1wYCqasqaTNkZUo6wohKUX74o1M6vxenX+WU17AISkAD8OsBu58tahyiT53lvtCj0MhSF3aICzNA1OC+GfikVLqABgz/sGZy787in1vs0me2amj/UM4Qo+r8TXLTOYWL7OtcqtAcJOHjrQMUh7pBIQ49ZVfnO0H1fHzsXb5exWLpXZQDUzkUXPUOXUWxFtkAOlkyJk65r7yan93p13Dj/vZYQR2vz79ksJF13NPXHd1OjbHI+M4AcHFt5E91pJ0XpOAqqpkATX/brQ+mWd/1NzXQQ1NBvxpQb+q0W2AObglPApBMjlT7J5pocMq5bt6ocHV77sUb/psRcrHcAupglvvQ35QX4gTlRS37oj8wb8IbZx6mu+3//Qwc6KOBQWimlZvL/i6yt8dfHQwnzR39cFLzPvM78PN4UFD99/L3oqZ/Gg0/ufWI6aVwSU+fLsS7JRpLoSkrNkZgo5+0rGYKvE4qS7aRclYQl/m3vXDPJO15j4jlwGUI2pQogpLPmc0xn0nGt+qI/Xa0Rxn0h5SELv0lutdRQvEtrh4XkkltziTRDHz5wnGfdWZSTsri5Y1au8gk+V1IsEisCnshlb7+JzWeAHyCRK9/uEdsP8AO47MldYMx1/f8RO5GXm/XM1drpx67eSas/m9/oj9Znm89+d7M+DJ5ffv2N13/8f05f713pWV9ynEj8Tcdt3Q7rRf0IqVJJq8rqKrFiwRmfNGf2xHt6zB6XwK4SIPOO+s+JYWw/b4PRkzp/SewcC0pDmSjP/x2cLJ/iymZ9xcZYq7ju7hWR6WetikCUCryqt8jHNOZdLqWFKIYMF7a49a/yqW0ho6iKdJGbXunrm0VAA6kPFDvMY485ZCkrh9KKa/4n/MGX5U2m8+lA9vF/mI/9Phzd/uxvWwr2Ly+qw9dv9PWfX7qOJ6ebHW2+eBxH9kkp7eGWhHeZQDbXSyKq6AiKDmrtllc5dqlomH5HR8GswjJKYJBUDqIJuZMpSJs0ihGRPzF0mJmEeZ/1WfP9nBv0mvWPE8TXRzDc3Io3vQzTsc5Hh9i/7XH6I42nFAVrqXu99qtRy8aXxX3kxTBSFVxKjGVVJrRKl9HzV7kdPnThwY9McHv97fr6ovgcmjbmj42suKJiafxzAbTMteHsmLlWV5Rn8WBzX3nKHdTUI+nwfDRL+gmCktLIA7TMtUI5M7fyYReQg9MGWHyh166mRnJfbbKsbnW3QqSW4DVdthG8zG01u2WulbPtm4fsWjxY89HyN1+3V7Q9nc63tcLGxTOVTKwAvM41dXTs3I7Pb65F7+4YMKhmXjQFqpzYa/niso4KYY0FxMyj+Fzs3FZ19vVr3Er4wXCmSZdxdlBVYxqebd1QFcXbNAOszrWJ7q08BSdtvxxnjNwPtiP/anbFVawyN+9YRWJlV0YCvMxVCx071yDOg8AE1gaYs20NUZW0629LE8TPS7LXc3t12sDWWvE74dQLzM7fUcOx83fqiAfGELxqAe81j5nRCKYyL9k+5bBbbZqdvaVtTTIez8kYIQLEzgMyf+38CjnRBxQSBKeAtzTfI6Y+pP6z3uZ6t7JaRbf1yc2nx0vbSRdXSJrInR7zVy8SCRRBInd6Tl+5bUBRAR96e5PCc/r8KzmUVjn/H8dIZ3ju7efz42w78zGcCr3y6E6i6f6jaPly7ai8/+zbHF56cW23G+dBuv+rfaw+rh7xKe8cSuGLGR1IPU5FUKUqu04c9WlskU1Sby5+aq79poRnoik4Corh7PQ2fprmXKNgcnht3G1eC8vq19627rLbYzP+z9TRuL86vJBr4Doe5xwjFMuKigVpiKtSTbu8cJZLRwwkaxgkvsjd78tXjgloQCJ3vy0fswlAU8LJVXQmqO0K5pX+/3i5Xat+epvVA6/zJ3yESWjc9LTL3OPBh/3R+9fDLxw1Tl9HY3Wdbk+r50mckUMbAmPvIeH4N9XQwy7J2EvHkShRrkbwPmStlw2HYUkuLb55KSLnnDLnDEn5cecl7MpRmChC3WBjNnnnHkt22+uvuomDCdIBknWDmISPI0MMXxCDy/ew4hrZEGutk92CGCp/KJASF36YPS/Lk0ZHBgUcErnb23w3YwKjAS4Kl48xKs4L4/9xxPhlWs1O7v5fpP3rJy/ae9NOD89uiz82vrt7+WuxvMp94WffwfeKbgpPrRNaWTBXwYmaXH3zpbPXaZImH/57YHDU4aBGTXL3bu8re5PWifw01Na33hJqcsvRrrfBuGPaCxyFG2xahw7V2qf9uoZqvkIJqVrVGnG1FMp0CIZqxAaE4TBlqZExbURVgXgBnsj9vpSv3Dg62bH3SOR+bcev2CoS4ZY1ryGxYqyj/j8ioS6b3lan7If27f1sf3Tn9b//1Rd9+Je/PorbX/y7dTk+/v3+489Tno/vmyF9IYeTh7InKVkELos557RbA5dVq/0tfFvZu+nk5xhvlpODXH7dBAZIHXxzzHI3dV5x0O4syzrZZnwNDj98CO6347scqzMcHbPQ9jlGH5+wvpxFX+Nnjk+A2tnhjwsR");var Hl=$e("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TCmmlGFMQighNIpJCCmETEpKqZVUQUglpVIqCKmkVEpGpaWUUsoglFJSKhWEVEoqpQAAsAMHALADC6HQkJUAQB4AAEGIUowxxpyUUinGnHNOSqkUY845J6VkjDHnnJNSMsaYc85JKR1zzjnnpJSMOeecc1JK55xzzjkppZTOOeeclFJKCJ1zTkoppXPOOScAAKjAAQAgwEaRzQlGggoNWQkApAIAGBzHsjRN0zxPFDVJ0jTP8zxRNE1NsjTN8zxPFE2T53meKIqiaaoqz/M8URRF01RVriuKpmmaqqqqZFkURdE0VVV1YZqmqaqq6rowTVFUVdV1Xciyaaqq68oybNs0VdV1ZRmoqqrKriwD11VV15VlAQDgCQ4AQAU2rI5wUjQWWGjISgAgAwCAIAQhpRRCSimElFIIKaUQEgAAMOAAABBgQhkoNGRFABAnAAAgJKWCTkoloZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWTUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUklJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJJKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZQKANCNcADQfTChDBQashIASAUAAIxRijEIqcVWIcSYcxJaa61CiDHnJLSUYs+YcxBKaS22njHHIJSSWou9lM5JSa21GHsqHaOSUksx9t5LKSWl2GLsvaeQQo4txth7zzGlFlursfdeY0qx1Rhj7733GGOrsdbee+8xtlZrjgUAYDY4AEAk2LA6wknRWGChISsBgJAAAMIYpRhjzDnnnHNOSskYc85BCCGEEEopGWPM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");var kl=$e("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TCmmlGFMQighNIpJCCmETEpKqZVUQUglpVIqCKmkVEpGpaWUUsoglFJSKhWEVEoqpQAAsAMHALADC6HQkJUAQB4AAEGIUowxxpyUUinGnHNOSqkUY845J6VkjDHnnJNSMsaYc85JKR1zzjnnpJSMOeecc1JK55xzzjkppZTOOeeclFJKCJ1zTkoppXPOOScAAKjAAQAgwEaRzQlGggoNWQkApAIAGBzHsjRN0zxPFDVJ0jTP8zxRNE1NsjTN8zxPFE2T53meKIqiaaoqz/M8URRF01RVriuKpmmaqqqqZFkURdE0VVV1YZqmqaqq6rowTVFUVdV1Xciyaaqq68oybNs0VdV1ZRmoqqrKriwD11VV15VlAQDgCQ4AQAU2rI5wUjQWWGjISgAgAwCAIAQhpRRCSimElFIIKaUQEgAAMOAAABBgQhkoNGRFABAnAAAgJKWCTkoloZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWTUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUklJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJJKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZQKANCNcADQfTChDBQashIASAUAAIxRijEIqcVWIcSYcxJaa61CiDHnJLSUYs+YcxBKaS22njHHIJSSWou9lM5JSa21GHsqHaOSUksx9t5LKSWl2GLsvaeQQo4txth7zzGlFlursfdeY0qx1Rhj7733GGOrsdbee+8xtlZrjgUAYDY4AEAk2LA6wknRWGChISsBgJAAAMIYpRhjzDnnnHNOSskYc85BCCGEEEopGWPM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");var Vl=$e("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TCmmlGFMQighNIpJCCmETEpKqZVUQUglpVIqCKmkVEpGpaWUUsoglFJSKhWEVEoqpQAAsAMHALADC6HQkJUAQB4AAEGIUowxxpyUUinGnHNOSqkUY845J6VkjDHnnJNSMsaYc85JKR1zzjnnpJSMOeecc1JK55xzzjkppZTOOeeclFJKCJ1zTkoppXPOOScAAKjAAQAgwEaRzQlGggoNWQkApAIAGBzHsjRN0zxPFDVJ0jTP8zxRNE1NsjTN8zxPFE2T53meKIqiaaoqz/M8URRF01RVriuKpmmaqqqqZFkURdE0VVV1YZqmqaqq6rowTVFUVdV1Xciyaaqq68oybNs0VdV1ZRmoqqrKriwD11VV15VlAQDgCQ4AQAU2rI5wUjQWWGjISgAgAwCAIAQhpRRCSimElFIIKaUQEgAAMOAAABBgQhkoNGRFABAnAAAgJKWCTkoloZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWTUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUklJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJJKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZRSSimllFJKKaWUUkoppZQKANCNcADQfTChDBQashIASAUAAIxRijEIqcVWIcSYcxJaa61CiDHnJLSUYs+YcxBKaS22njHHIJSSWou9lM5JSa21GHsqHaOSUksx9t5LKSWl2GLsvaeQQo4txth7zzGlFlursfdeY0qx1Rhj7733GGOrsdbee+8xtlZrjgUAYDY4AEAk2LA6wknRWGChISsBgJAAAMIYpRhjzDnnnHNOSskYc85BCCGEEEopGWPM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");var jg=[Ol,Bl,zl,Hl,kl,Vl],Ka=[[2,.385,.26],[2,.68,.29],[2,.98,.3],[2,1.13,.26],[1,.66,.26],[1,.81,.26],[1,.94,.25],[0,1.03,.3],[0,.64,.3]],Gl=[[3,.15,.16],[4,.06,.16],[5,.11,.16]];function t0(){let i=null,t=null,e=[],n=!0,s=-1,r=0;function a(){if(i)return i;try{i=new AudioContext}catch{return null}t=i.createGain(),t.gain.value=.9;let h=i.createDynamicsCompressor();return t.connect(h),h.connect(i.destination),jg.forEach((u,d)=>{let p=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);i?.decodeAudioData(p).then(g=>{e[d]=g},()=>{})}),i}function o([h,u,d],p,g){let v=e[h];if(!n||!i||!t||i.state!=="running"||!v)return;let m=i.currentTime,f=d/g,b=i.createBufferSource();b.buffer=v,b.playbackRate.value=g;let x=i.createGain(),_=p/Math.sqrt(1+r);x.gain.setValueAtTime(0,m),x.gain.linearRampToValueAtTime(_,m+.004),x.gain.setValueAtTime(_,m+Math.max(.01,f-.06)),x.gain.linearRampToValueAtTime(0,m+f),b.connect(x),x.connect(t),r+=1,b.onended=()=>{r=Math.max(0,r-1)},b.start(m,u,d)}function l(h,u,d,p,g="sine"){if(!n||!i||!t||i.state!=="running")return;let v=i.currentTime+u,m=i.createOscillator();m.type=g,m.frequency.value=h;let f=i.createGain();f.gain.setValueAtTime(1e-4,v),f.gain.exponentialRampToValueAtTime(p,v+.008),f.gain.exponentialRampToValueAtTime(1e-4,v+d),m.connect(f),f.connect(t),m.start(v),m.stop(v+d+.02)}let c=(h,u)=>h[u%h.length];return{unlock(){if(!n)return;let h=a();h?.state==="suspended"&&h.resume().catch(()=>{})},setEnabled(h){n=h},chatter(h){let u=Math.floor(Math.random()*Ka.length);u===s&&(u=(u+1)%Ka.length),s=u;let d=1+Math.min(Math.max(h-1,0),12)*.018+(Math.random()-.5)*.05;o(c(Ka,u),.95,d)},hit(h){let u=Math.floor(Math.random()*Gl.length);o(c(Gl,u),.2+h*.8,.95+Math.random()*.15)},settle(h){h===12?(l(784,0,.7,.13),l(1175,.09,.7,.11),l(1568,.2,.9,.1)):h===1&&(l(92,0,.6,.4),l(69,.05,.75,.32,"triangle"))}}}export{t0 as createDiceSound,Xg as createDiceStage};
