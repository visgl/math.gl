"use strict";(self.webpackChunkproject_website=self.webpackChunkproject_website||[]).push([["73109"],{98566(t,e,o){o.d(e,{A:()=>y});var i=o(12041),s=o(47345),r=o(94022),n=o(29719),a=o(25667);let l=Math.PI/180;class c extends s.A{constructor(t){let{height:e,projectionMatrix:o,fovy:i=50,orbitAxis:s="Z",target:a=[0,0,0],rotationX:c=0,rotationOrbit:p=0,zoom:u=0}=t,h=o?o[5]/2:(0,n.wZ)(i);super({...t,viewMatrix:function({height:t,focalDistance:e,orbitAxis:o,rotationX:i,rotationOrbit:s,zoom:n}){let a=new r.k().lookAt({eye:"Z"===o?[0,-e,0]:[0,0,e],up:"Z"===o?[0,0,1]:[0,1,0]});a.rotateX(i*l),"Z"===o?a.rotateZ(s*l):a.rotateY(s*l);let c=Math.pow(2,n)/t;return a.scale(c),a}({height:e||1,focalDistance:h,orbitAxis:s,rotationX:c,rotationOrbit:p,zoom:u}),fovy:i,focalDistance:h,position:a,zoom:u}),this.target=a,this.orbitAxis=s,this.rotationX=c,this.rotationOrbit=p,this.fovy=i,this.projectedCenter=this.project(this.center)}unproject(t,{topLeft:e=!0}={}){let[o,i,s=this.projectedCenter[2]]=t,r=e?i:this.height-i,[a,l,c]=(0,n.xJ)([o,r,s],this.pixelUnprojectionMatrix);return[a,l,c]}panByPosition(t,e,o){let i=this.project(t),{near:s,far:r}=(0,a.om)(this.projectionMatrix),n=s*r/(r-i[2]*(r-s))/(s*r/(r-this.projectedCenter[2]*(r-s))),l=[this.width/2+(i[0]-e[0])*n,this.height/2+(i[1]-e[1])*n,this.projectedCenter[2]];return{target:this.unproject(l)}}}c.displayName="OrbitViewport";var p=o(49105),u=o(79433),h=o(60676),m=o(58532),d=o(70053);class g extends h.A{constructor(t){let{width:e,height:o,rotationX:i=0,rotationOrbit:s=0,target:r=[0,0,0],zoom:n=0,minRotationX:a=-90,maxRotationX:l=90,minZoom:c=-1/0,maxZoom:p=1/0,maxBounds:u=null,maxBoundsPadding:h=null,startPanPosition:m,startRotatePos:d,startRotationX:g,startRotationOrbit:f,startZoomPosition:v,startZoom:y}=t;super({width:e,height:o,rotationX:i,rotationOrbit:s,target:r,zoom:n,minRotationX:a,maxRotationX:l,minZoom:c,maxZoom:p,maxBounds:u,maxBoundsPadding:h},{startPanPosition:m,startRotatePos:d,startRotationX:g,startRotationOrbit:f,startZoomPosition:v,startZoom:y},t.makeViewport),this.unproject3D=t.unproject3D}panStart({pos:t}){return this._getUpdatedState({startPanPosition:this._unproject(t)})}pan({pos:t,startPosition:e}){let o=this.getState().startPanPosition||e;if(!o)return this;let i=this.makeViewport(this.getViewportProps()).panByPosition(o,t);return this._getUpdatedState(i)}panEnd(){return this._getUpdatedState({startPanPosition:null})}rotateStart({pos:t}){return this._getUpdatedState({startRotatePos:t,startRotationX:this.getViewportProps().rotationX,startRotationOrbit:this.getViewportProps().rotationOrbit})}rotate({pos:t,deltaAngleX:e=0,deltaAngleY:o=0}){let i,{startRotatePos:s,startRotationX:r,startRotationOrbit:n}=this.getState(),{width:a,height:l}=this.getViewportProps();if(!s||void 0===r||void 0===n)return this;if(t){let e=(t[0]-s[0])/a;(r<-90||r>90)&&(e*=-1),i={rotationX:r+180*((t[1]-s[1])/l),rotationOrbit:n+180*e}}else i={rotationX:r+o,rotationOrbit:n+e};return this._getUpdatedState(i)}rotateEnd(){return this._getUpdatedState({startRotationX:null,startRotationOrbit:null})}shortestPathFrom(t){let e=t.getViewportProps(),o={...this.getViewportProps()},{rotationOrbit:i}=o;return Math.abs(i-e.rotationOrbit)>180&&(o.rotationOrbit=i<0?i+360:i-360),o}zoomStart({pos:t}){return this._getUpdatedState({startZoomPosition:this._unproject(t),startZoom:this.getViewportProps().zoom})}zoom({pos:t,startPos:e,scale:o}){let{startZoom:i,startZoomPosition:s}=this.getState();if(s||(i=this.getViewportProps().zoom,s=this._unproject(e||t)),!s)return this;let r=this._calculateNewZoom({scale:o,startZoom:i}),n=this.makeViewport({...this.getViewportProps(),zoom:r});return this._getUpdatedState({zoom:r,...n.panByPosition(s,t)})}zoomEnd(){return this._getUpdatedState({startZoomPosition:null,startZoom:null})}zoomIn(t=2){return this._getUpdatedState({zoom:this._calculateNewZoom({scale:t})})}zoomOut(t=2){return this._getUpdatedState({zoom:this._calculateNewZoom({scale:1/t})})}moveLeft(t=50){return this._panFromCenter([-t,0])}moveRight(t=50){return this._panFromCenter([t,0])}moveUp(t=50){return this._panFromCenter([0,-t])}moveDown(t=50){return this._panFromCenter([0,t])}rotateLeft(t=15){return this._getUpdatedState({rotationOrbit:this.getViewportProps().rotationOrbit-t})}rotateRight(t=15){return this._getUpdatedState({rotationOrbit:this.getViewportProps().rotationOrbit+t})}rotateUp(t=10){return this._getUpdatedState({rotationX:this.getViewportProps().rotationX-t})}rotateDown(t=10){return this._getUpdatedState({rotationX:this.getViewportProps().rotationX+t})}_project(t){return this.makeViewport(this.getViewportProps()).project(t)}_unproject(t){let e=this.unproject3D?.(t);return e||this.makeViewport(this.getViewportProps()).unproject(t)}_calculateNewZoom({scale:t,startZoom:e}){void 0===e&&(e=this.getViewportProps().zoom);let o=e+Math.log2(t);return this._constrainZoom(o)}_panFromCenter(t){let{target:e}=this.getViewportProps(),o=this._project(e);return this.pan({startPosition:e,pos:[o[0]+t[0],o[1]+t[1]]})}_getUpdatedState(t){return new this.constructor({makeViewport:this.makeViewport,...this.getViewportProps(),...this.getState(),...t})}applyConstraints(t){let{maxRotationX:e,minRotationX:o,rotationOrbit:i}=t;return t.zoom=this._constrainZoom(t.zoom,t),t.rotationX=(0,p.qE)(t.rotationX,o,e),(i<-180||i>180)&&(t.rotationOrbit=(0,a.zi)(i+180,360)-180),t.target=this._constrainTarget(t),t}_constrainZoom(t,e){e||(e=this.getViewportProps());let{maxZoom:o,maxBounds:i}=e,{minZoom:s}=e;if(i&&e.width>0&&e.height>0){let r=(0,m.CI)(e.width,e.height,e.maxBoundsPadding),n=[];if(r.width>0||r.height>0){let a=this.makeViewport({...e,zoom:t}),l=(0,m.jo)(a,e.target,r);r.width>0&&n.push(l.left,l.right),r.height>0&&n.push(l.top,l.bottom);let c=2*Math.min(...n),p=i[1][0]-i[0][0],u=i[1][1]-i[0][1],h=(i[1][2]??0)-(i[0][2]??0),d=Math.sqrt(p*p+u*u+h*h);c>0&&d>0&&(s=Math.max(s,Math.log2(c/d)))>o&&(s=o)}}return(0,p.qE)(t,s,o)}_constrainTarget(t){let{target:e,maxBounds:o}=t;if(!o)return e;let i=(0,m.CI)(t.width,t.height,t.maxBoundsPadding);if(i.width<0||i.height<0)return e;let[[s,r,n=0],[a,l,c=0]]=o;if(e[0]>=s&&e[0]<=a&&e[1]>=r&&e[1]<=l&&e[2]>=n&&e[2]<=c)return e;let u=this.makeViewport?.(t);if(u){let{cameraPosition:t}=u,o=t[0]-e[0],i=t[1]-e[1],h=t[2]-e[2],m=o*e[0]+i*e[1]+h*e[2],d=o*(o>=0?s:a)+i*(i>=0?r:l)+h*(h>=0?n:c),g=o*(o>=0?a:s)+i*(i>=0?l:r)+h*(h>=0?c:n);if((o||i||h)&&m>=d&&m<=g){let t=t=>(0,p.qE)(t,s,a),u=t=>(0,p.qE)(t,r,l),d=t=>(0,p.qE)(t,n,c),g=s=>o*t(e[0]-s*o)+i*u(e[1]-s*i)+h*d(e[2]-s*h)-m,f=-1,v=1,y=g(-1),M=g(v);for(;y<0;)v=f,M=y,f*=2,y=g(f);for(;M>0;)f=v,y=M,v*=2,M=g(v);for(let t=0;t<30;t++){let t=(f+v)/2;g(t)>0?f=t:v=t}let x=(f+v)/2;return[t(e[0]-x*o),u(e[1]-x*i),d(e[2]-x*h)]}}return[(0,p.qE)(e[0],s,a),(0,p.qE)(e[1],r,l),(0,p.qE)(e[2],n,c)]}}class f extends u.A{constructor(){super(...arguments),this.ControllerState=g,this.transition={transitionDuration:300,transitionInterpolator:new d.A({transitionProps:{compare:["target","zoom","rotationX","rotationOrbit"],required:["target","zoom"]}})},this._unproject3D=t=>{if(this.pickPosition){let{x:e,y:o}=this.props,i=this.pickPosition(e+t[0],o+t[1]);if(i&&i.coordinate)return i.coordinate}return null}}setProps(t){t.unproject3D=this._unproject3D,super.setProps(t)}}class v extends i.A{constructor(t={}){super(t),this.props.orbitAxis=t.orbitAxis||"Z"}getViewportType(){return c}get ControllerType(){return f}}v.displayName="OrbitView";let y=v},10437(t,e,o){o.d(e,{A:()=>U});var i=o(3459),s=o(28810),r=o(84175),n=o(46487),a=o(78168),l=o(83895),c=o(60608),p=o(7914),u=o(88599),h=o(55861),m=o(84506),d=o(43874),g=o(83205),f=o(88867),v=o(59448),y=o(53439);let M=Math.PI/180,x=new Float32Array(16),w=new Float32Array(12);function _(t,e,o){let i=e[0]*M,s=e[1]*M,r=e[2]*M,n=Math.sin(r),a=Math.sin(i),l=Math.sin(s),c=Math.cos(r),p=Math.cos(i),u=Math.cos(s),h=o[0],m=o[1],d=o[2];t[0]=h*u*p,t[1]=h*l*p,t[2]=-(h*a),t[3]=m*(-l*c+u*a*n),t[4]=m*(u*c+l*a*n),t[5]=m*p*n,t[6]=d*(l*n+u*a*c),t[7]=d*(-u*n+l*a*c),t[8]=d*p*c}function C(t){return t[0]=t[0],t[1]=t[1],t[2]=t[2],t[3]=t[4],t[4]=t[5],t[5]=t[6],t[6]=t[8],t[7]=t[9],t[8]=t[10],t[9]=t[12],t[10]=t[13],t[11]=t[14],t.subarray(0,12)}let b={size:12,accessor:["getOrientation","getScale","getTranslation","getTransformMatrix"],shaderAttributes:{instanceModelMatrixCol0:{size:3,elementOffset:0},instanceModelMatrixCol1:{size:3,elementOffset:3},instanceModelMatrixCol2:{size:3,elementOffset:6},instanceTranslation:{size:3,elementOffset:9}},update(t,{startRow:e,endRow:o}){let{data:i,getOrientation:s,getScale:r,getTranslation:n,getTransformMatrix:a}=this.props,l=Array.isArray(a)&&16===a.length,c=Array.isArray(r),p=Array.isArray(s),u=Array.isArray(n),h="function"==typeof a;t.constant=l||!h&&p&&c&&u;let m=t.value;if(t.constant){let e;l?(x.set(a),e=C(x)):(_(e=w,s,r),e.set(n,9)),t.value=new Float32Array(e)}else{let l=e*t.size,{iterable:d,objectInfo:g}=(0,y.X)(i,e,o);for(let t of d){let e;g.index++;let o=h?a(t,g):null;o?.length===16?(x.set(o),e=C(x)):(_(e=w,p?s:s(t,g),c?r:r(t,g)),e.set(u?n:n(t,g),9)),m[l++]=e[0],m[l++]=e[1],m[l++]=e[2],m[l++]=e[3],m[l++]=e[4],m[l++]=e[5],m[l++]=e[6],m[l++]=e[7],m[l++]=e[8],m[l++]=e[9],m[l++]=e[10],m[l++]=e[11]}}}},P=`\
layout(std140) uniform simpleMeshUniforms {
  float sizeScale;
  bool composeModelMatrix;
  bool hasTexture;
  bool flatShading;
  highp uint rowIndexOffset;
} simpleMesh;
`,T={name:"simpleMesh",source:`\
struct SimpleMeshUniforms {
  sizeScale: f32,
  composeModelMatrix: i32,
  hasTexture: i32,
  flatShading: i32,
  rowIndexOffset: u32,
};

@group(0) @binding(auto) var<uniform> simpleMesh: SimpleMeshUniforms;
@group(0) @binding(auto) var simpleMeshTexture: texture_2d<f32>;
@group(0) @binding(auto) var simpleMeshTextureSampler: sampler;
`,vs:P,fs:P,uniformTypes:{sizeScale:"f32",composeModelMatrix:"i32",hasTexture:"i32",flatShading:"i32",rowIndexOffset:"u32"}},S=`#version 300 es
#define SHADER_NAME simple-mesh-layer-vs
in vec3 positions;
in vec3 normals;
in vec3 colors;
in vec2 texCoords;
in vec3 instancePositions;
in vec3 instancePositions64Low;
in vec4 instanceColors;
in vec3 instanceModelMatrixCol0;
in vec3 instanceModelMatrixCol1;
in vec3 instanceModelMatrixCol2;
in vec3 instanceTranslation;
out vec2 vTexCoord;
out vec3 cameraPosition;
out vec3 normals_commonspace;
out vec4 position_commonspace;
out vec4 vColor;
void main(void) {
geometry.worldPosition = instancePositions;
geometry.uv = texCoords;
geometry.pickingColor = picking_getPickingColorFromIndex(uint(gl_InstanceID) + simpleMesh.rowIndexOffset);
vTexCoord = texCoords;
cameraPosition = project.cameraPosition;
vColor = vec4(colors * instanceColors.rgb, instanceColors.a);
mat3 instanceModelMatrix = mat3(instanceModelMatrixCol0, instanceModelMatrixCol1, instanceModelMatrixCol2);
vec3 pos = (instanceModelMatrix * positions) * simpleMesh.sizeScale + instanceTranslation;
if (simpleMesh.composeModelMatrix) {
DECKGL_FILTER_SIZE(pos, geometry);
normals_commonspace = project_normal(normalTransform_direction(instanceModelMatrix, normals));
geometry.worldPosition += pos;
vec3 high = instancePositions + pos;
vec3 low = instancePositions64Low;
if (project.projectionMode == PROJECTION_MODE_IDENTITY) {
bvec3 local = greaterThan(abs(instancePositions), abs(pos));
high = mix(high, instancePositions, local);
low = mix(low, instancePositions64Low + pos, local);
}
gl_Position = project_position_to_clipspace(high, low, vec3(0.0), position_commonspace);
geometry.position = position_commonspace;
}
else {
pos = project_size(pos);
DECKGL_FILTER_SIZE(pos, geometry);
gl_Position = project_position_to_clipspace(instancePositions, instancePositions64Low, pos, position_commonspace);
geometry.position = position_commonspace;
normals_commonspace = project_normal(normalTransform_direction(instanceModelMatrix, normals));
}
geometry.normal = normals_commonspace;
DECKGL_FILTER_GL_POSITION(gl_Position, geometry);
DECKGL_FILTER_COLOR(vColor, geometry);
}
`,A=`#version 300 es
#define SHADER_NAME simple-mesh-layer-fs
precision highp float;
uniform sampler2D sampler;
in vec2 vTexCoord;
in vec3 cameraPosition;
in vec3 normals_commonspace;
in vec4 position_commonspace;
in vec4 vColor;
out vec4 fragColor;
void main(void) {
geometry.uv = vTexCoord;
vec3 normal;
if (simpleMesh.flatShading) {
normal = normalize(cross(dFdx(position_commonspace.xyz), dFdy(position_commonspace.xyz)));
} else {
normal = normals_commonspace;
}
vec4 color = simpleMesh.hasTexture ? texture(sampler, vTexCoord) : vColor;
DECKGL_FILTER_COLOR(color, geometry);
vec3 lightColor = lighting_getLightColor(color.rgb, cameraPosition, position_commonspace.xyz, normal);
fragColor = vec4(lightColor, color.a * layer.opacity);
}
`,O=`\
struct Attributes {
  @builtin(instance_index) instanceIndex: u32,
  @location(0) positions: vec3<f32>,
  @location(1) normals: vec3<f32>,
  @location(2) colors: vec3<f32>,
  @location(3) texCoords: vec2<f32>,
  @location(4) instancePositions: vec3<f32>,
  @location(5) instancePositions64Low: vec3<f32>,
  @location(6) instanceColors: vec4<f32>,
  @location(7) instanceModelMatrixCol0: vec3<f32>,
  @location(8) instanceModelMatrixCol1: vec3<f32>,
  @location(9) instanceModelMatrixCol2: vec3<f32>,
  @location(10) instanceTranslation: vec3<f32>,
};

struct Varyings {
  @builtin(position) position: vec4<f32>,
  @location(0) color: vec4<f32>,
  @location(1) texCoords: vec2<f32>,
  @location(2) normal: vec3<f32>,
  @location(3) positionCommon: vec3<f32>,
  @location(4) pickingColor: vec3<f32>,
};

@vertex
fn vertexMain(attributes: Attributes) -> Varyings {
  var varyings: Varyings;

  geometry.worldPosition = attributes.instancePositions;
  geometry.uv = attributes.texCoords;
  geometry.pickingColor = picking_getPickingColorFromIndex(attributes.instanceIndex + simpleMesh.rowIndexOffset);

  let instanceModelMatrix = mat3x3<f32>(
    attributes.instanceModelMatrixCol0,
    attributes.instanceModelMatrixCol1,
    attributes.instanceModelMatrixCol2
  );
  var meshPosition =
    (instanceModelMatrix * attributes.positions) * simpleMesh.sizeScale +
    attributes.instanceTranslation;

  if (simpleMesh.composeModelMatrix != 0) {
    DECKGL_FILTER_SIZE(&meshPosition, geometry);
    geometry.normal = project_normal(normalTransform_direction(instanceModelMatrix, attributes.normals));
    geometry.worldPosition += meshPosition;
    // Preserve local detail until identity projection subtracts the viewport origin.
    var high = attributes.instancePositions + meshPosition;
    var low = attributes.instancePositions64Low;
    if (project.projectionMode == PROJECTION_MODE_IDENTITY) {
      let local = abs(attributes.instancePositions) > abs(meshPosition);
      high = select(high, attributes.instancePositions, local);
      low = select(low, attributes.instancePositions64Low + meshPosition, local);
    }
    let projected = project_position_to_clipspace_and_commonspace(
      high,
      low,
      vec3<f32>(0.0)
    );
    geometry.position = projected.commonPosition;
    varyings.position = projected.clipPosition;
  } else {
    meshPosition = project_size_vec3(meshPosition);
    DECKGL_FILTER_SIZE(&meshPosition, geometry);
    let projected = project_position_to_clipspace_and_commonspace(
      attributes.instancePositions,
      attributes.instancePositions64Low,
      meshPosition
    );
    geometry.position = projected.commonPosition;
    geometry.normal = project_normal(normalTransform_direction(instanceModelMatrix, attributes.normals));
    varyings.position = projected.clipPosition;
  }

  varyings.color = vec4<f32>(
    attributes.colors * attributes.instanceColors.rgb,
    attributes.instanceColors.a
  );
  varyings.texCoords = attributes.texCoords;
  varyings.normal = geometry.normal;
  varyings.positionCommon = geometry.position.xyz;
  varyings.pickingColor = geometry.pickingColor;
  DECKGL_FILTER_GL_POSITION(&varyings.position, geometry);
  return varyings;
}

@fragment
fn fragmentMain(varyings: Varyings) -> @location(0) vec4<f32> {
  geometry.uv = varyings.texCoords;
  fragmentGeometry.uv = geometry.uv;

  if (picking.isActive > 0.5) {
    if (!picking_isColorValid(varyings.pickingColor)) {
      discard;
    }
    var extensionColor = vec4<f32>(varyings.pickingColor, 1.0);
    DECKGL_FILTER_COLOR(&extensionColor, fragmentGeometry);
    // Color filters may discard, but must not alter the picking payload.
    return picking_getFragmentOutput(varyings.pickingColor, varyings.position);
  }

  var color = varyings.color;
  if (simpleMesh.hasTexture != 0) {
    color = textureSample(simpleMeshTexture, simpleMeshTextureSampler, varyings.texCoords);
  }

  var normal = varyings.normal;
  if (simpleMesh.flatShading != 0) {
    // WebGPU's screen-space Y axis reverses the derivative orientation used by GLSL flat shading.
    normal = normalize(cross(dpdy(varyings.positionCommon), dpdx(varyings.positionCommon)));
  }

  DECKGL_FILTER_COLOR_BEFORE_LIGHTING(&color, fragmentGeometry);
  color = vec4<f32>(
    lighting_getLightColor2(color.rgb, project.cameraPosition, varyings.positionCommon, normal),
    color.a * layer.opacity
  );

  if (picking.isHighlightActive > 0.5) {
    let highlightedColor = picking_normalizeColor(picking.highlightedObjectColor);
    if (picking_isColorZero(abs(varyings.pickingColor - highlightedColor))) {
      let blendedAlpha = picking.highlightColor.a + color.a * (1.0 - picking.highlightColor.a);
      if (blendedAlpha > 0.0) {
        color = vec4<f32>(
          mix(color.rgb, picking.highlightColor.rgb, picking.highlightColor.a / blendedAlpha),
          blendedAlpha
        );
      }
    }
  }

  DECKGL_FILTER_COLOR(&color, fragmentGeometry);
  return deckgl_premultiplied_alpha(color);
}
`;var I=o(8994);let j=["getTransformMatrix","getOrientation","getScale","getTranslation"],z=Object.keys(b.shaderAttributes),E={positions:{attribute:"instancePositions",accessor:"getPosition",arrowAccessor:!0,semantic:"position",size:3},colors:{attribute:"instanceColors",accessor:"getColor",arrowAccessor:!0,semantic:"color",size:4}};for(let t of z)E[t]={attribute:t,accessor:t,semantic:"vector",size:3,prop:!1};var L=o(37151);function k(t){let e;if(t.positions instanceof Float32Array){let{positions:o,normals:i,texCoords:s}=t;e={positions:{value:o,size:3}},i&&(e.normals={value:i,size:3}),s&&(e.texCoords={value:s,size:2})}else e=t;let o=e.positions||e.POSITION;i.A.assert(o,'no "positions" or "POSITION" attribute in mesh');let s=o.value.length/o.size,r=e.COLOR_0||e.colors;r||(r={size:3,value:new Float32Array(3*s).fill(1)});let n=e.NORMAL||e.normals;n||(n={size:3,value:new Float32Array(3*s).fill(0)});let a=e.TEXCOORD_0||e.texCoords;return a||(a={size:2,value:new Float32Array(2*s).fill(0)}),{positions:o,colors:r,normals:n,texCoords:a}}function V(t){if(t instanceof d.V2)return t.attributes=k(t.attributes),t;if(!t.attributes)return new d.V2({topology:"triangle-list",attributes:k(t)});{let{indices:e}=t,o=e?.value,i=o instanceof Int32Array?{...e,value:new Uint32Array(o.buffer,o.byteOffset,o.length)}:e;return new d.V2({...t,indices:i,topology:"triangle-list",attributes:k(t.attributes)})}}let F=t=>t.position,N=[0,0,0,255];function R(t){return void 0===t.owner&&t.transferOwnershipTo(null),t}function D(t){if(t instanceof g.u)return!!(t.attributes.normals||t.bufferLayout?.some(t=>t.attributes?.some(t=>"normals"===t.attribute)));let e=t.attributes||t;return!!(e.NORMAL||e.normals)}class G extends s.A{getShaders(){return super.getShaders({vs:S,fs:A,source:O,defines:{TERRAIN_COVER_BEFORE_LIGHTING:!0},modules:[r.A,n.A,a.w,l.Ay,m.K,T]})}getBounds(){if(this.props._instanced)return this.state.columns?this.state.columns.getBounds():super.getBounds();let t=this.state.positionBounds;if(t)return t;let{mesh:e}=this.props;if(!e||e instanceof g.u)return null;if(!(t=e.header?.boundingBox)){let{attributes:o}=V(e);o.POSITION=o.POSITION||o.positions,t=(0,L.l)(o)}let o=this.getAttributeManager()?.getAttributes().instanceModelMatrix,i=o?.value;if(t&&i&&i.length>=12&&this.getNumInstances()>0){let e=[[1/0,1/0,1/0],[-1/0,-1/0,-1/0]],s=o.constant?1:Math.min(this.getNumInstances(),Math.floor(i.length/12));for(let o=0;o<s;o++){let s=12*o;for(let o=0;o<8;o++){let r=t[1&o][0],n=t[o>>1&1][1],a=t[o>>2&1][2];for(let t=0;t<3;t++){let o=(i[s+t]*r+i[s+t+3]*n+i[s+t+6]*a)*this.props.sizeScale+i[s+t+9];e[0][t]=Math.min(e[0][t],o),e[1][t]=Math.max(e[1][t],o)}}}t=e}let s=super.getBounds();return t&&s&&(t=t.map((t,e)=>t.map((t,o)=>t+(s[e][o]||0)))),this.state.positionBounds=t,t}initializeState(){this.initializeAccessorAttributes(),this.setState({emptyTexture:this.context.device.createTexture({data:new Uint8Array(4),width:1,height:1})})}initializeAccessorAttributes(){this.getAttributeManager().addInstanced({instancePositions:{transition:!0,type:"float64",fp64:this.use64bitPositions(),...this.usePositionTransforms(),size:3,accessor:"getPosition"},instanceColors:{type:"unorm8",transition:!0,size:this.props.colorFormat.length,accessor:"getColor",semanticType:"color",defaultValue:N},instanceModelMatrix:b})}updateState(t){let{mesh:e}=t.props;if(e instanceof g.u&&e!==t.oldProps.mesh&&function(t){if(t.indices&&t.indices.data.length>1||Object.values(t.attributes).some(t=>t&&"data"in t&&t.data.length>1))throw Error("SimpleMeshLayer GPU mesh attributes and indices must be single-chunk")}(e),Object.keys(this.resolveColumns(E)).length)return void this.updateColumnState(t);let o=this.restoreAccessorState();super.updateState(t);let{props:i,oldProps:s,changeFlags:r}=t;r.propsOrDataChanged&&(this.state.positionBounds=null),(o||i.mesh!==s.mesh||r.extensionsChanged)&&(this.state.positionBounds=null,this.state.model?.destroy(),this.state.model=void 0,i.mesh&&(this.state.model=this.getModel(i.mesh),this.setState({hasNormals:D(i.mesh)})),this.getAttributeManager().invalidateAll()),i.texture!==s.texture&&i.texture instanceof h.g&&this.setTexture(i.texture),this.state.model&&this.state.model.setTopology(this.getMeshTopology())}updateColumnState(t){let{props:e,oldProps:o,changeFlags:i}=t;if(e.extensions.length||Object.keys(e.transitions||{}).length)throw Error("SimpleMesh Arrow columns do not support extensions or transitions");let s=!this.state.columns;s&&(this.state.model?.destroy(),this.state.model=void 0,this.internalState.attributeManager?.finalize(),this.internalState.attributeManager=null,this.state.columns=new c.h(this.context.device,{...E,colors:{...E.colors,defaultColor:N}},"SimpleMesh")),(s||e.mesh!==o.mesh)&&this.updateColumnModel(e.mesh);let r=this.state.arrowModel;r&&(r.setTopology(this.getMeshTopology()),r.shaderInputs.setProps({simpleMesh:this.getTextureProps(e.texture)})),this.updateInstanceColumns(t)}getMeshTopology(){let{mesh:t,wireframe:e}=this.props;return e?"line-strip":t instanceof g.u?t.topology:"triangle-list"}updateColumnModel(t){if(this.state.arrowModel?.destroy(),this.state.ownedArrowGeometry?.destroy(),this.state.arrowModel=void 0,this.state.ownedArrowGeometry=void 0,this.state.positionBounds=null,!t)return;let e=t instanceof g.u?R(t):(0,f.M)(this.context.device,V(t));e!==t&&(this.state.ownedArrowGeometry=e),this.state.hasNormals=D(t),this.state.arrowModel=new v.X(this.context.device,{...this.getShaders(),id:this.props.id,geometry:e,bufferLayout:this.state.columns.getBufferLayouts(),isInstanced:!0,inferDrawCount:"instance"})}updateInstanceColumns({props:t,oldProps:e,changeFlags:o}){let i=j.some(o=>{let i=t[o],s=e[o];return("function"!=typeof i||"function"!=typeof s)&&!(0,p.b)(i,s,1)});this.state.columns.updateIfNeeded({props:t,oldProps:e,changeFlags:{...o,dataChanged:o.dataChanged||!!i&&"mesh transforms changed"}},{normalizedColors:this.usesNormalizedColors(),dataLoading:this.internalState.isAsyncPropLoading("data"),changed:()=>{this.setState({}),this.setNeedsUpdate()},failed:t=>this.raiseError(t,"converting Arrow columns"),prepareFallbacks:(e,o,i)=>(function(t,e,o,i,s){let r=e.data?.attributes?.instanceModelMatrix,n=r instanceof I.h?{buffer:r}:ArrayBuffer.isView(r)?{value:r}:r;if(!n){let t=j.map(t=>e[t]),s="function"!=typeof t[0]&&t[0]?.length===16||t.every(t=>Array.isArray(t)),r=s?1:i,a=new Float32Array(12*r),{objectInfo:l}=(0,y.X)(e.data);for(let e=0;e<r;e++){l.index=e;let i=o.at(e),s="function"==typeof t[0]?t[0](i,l):t[0],[r,n,c]=s?.length===16?[[],[],[]]:t.slice(1).map(t=>"function"==typeof t?t(i,l):t);a.set(function(t,e,o,i){if(t?.length===16)return C(new Float32Array(t));let s=new Float32Array(12);return _(s,e,o),s.set(i,9),s}(s,r,n,c),12*e)}n={value:a,constant:s}}if(!n.constant&&!n.buffer&&i){let e=t.createBuffer({data:n.value,usage:I.h.VERTEX|I.h.COPY_DST});s(e),n={...n,buffer:e}}return Object.fromEntries(z.map((t,e)=>[t,{...n,size:3,stride:n.stride??48,offset:(n.offset??0)+12*e}]))})(this.context.device,t,e,o,i),positionOptions:{transform:this.usePositionTransforms().transform?.bind(this),fp64:this.use64bitPositions(),requireRows:!t.positions&&t.getPosition===F&&!t.data?.attributes?.getPosition}})}restoreAccessorState(){return!!this.state.columns&&(this.state.columns.destroy(),this.state.columns=void 0,this.updateColumnModel(null),this.internalState.attributeManager=super._getAttributeManager(),this.initializeAccessorAttributes(),!0)}getModels(){return this.state?.arrowModel?[this.state.arrowModel]:super.getModels()}getNumInstances(){return this.state?.columns&&!Number.isFinite(this.props.numInstances)?this.state.columns.length:super.getNumInstances()}finalizeState(t){super.finalizeState(t),this.state.columns?.destroy(),this.state.ownedArrowGeometry?.destroy(),this.state.emptyTexture.destroy()}draw(t){let{columns:e}=this.state,o=this.state.arrowModel??this.state.model;if(!o)return;let{viewport:i,renderPass:s}=this.context,{sizeScale:r,coordinateSystem:n,_instanced:a}=this.props,l={sizeScale:r,rowIndexOffset:0,composeModelMatrix:!a||function(t,e,o=!1){return o?"cartesian"===e:e===t.crs?.signature||"cartesian"===e||"meter-offsets"===e||"default"===e&&!t.isGeospatial}(i,this.state.sourceCrs?.signature||n,!!this.state.preproject),flatShading:!this.state.hasNormals};o.shaderInputs.setProps({simpleMesh:l}),e?e.draw(o,s,t=>o.shaderInputs.setProps({simpleMesh:{rowIndexOffset:t}}),this.getModelDrawOptions(o,t),this.getNumInstances()):o.draw(s,this.getModelDrawOptions(o,t))}get isLoaded(){return!!((this.state?.model||this.state?.arrowModel)&&!this.state.columns?.loading&&super.isLoaded)}getModel(t){let e=new u.A(this.context.device,{...this.getShaders(),id:this.props.id,bufferLayout:this.getAttributeManager().getBufferLayouts(),geometry:t instanceof g.u?R(t):V(t),isInstanced:!0});return e.shaderInputs.setProps({simpleMesh:this.getTextureProps(this.props.texture)}),e}setTexture(t){let{model:e}=this.state;e&&e.shaderInputs.setProps({simpleMesh:this.getTextureProps(t)})}getTextureProps(t){let e=t||this.state.emptyTexture;return{..."webgpu"===this.context.device.type?{simpleMeshTexture:e}:{sampler:e},hasTexture:!!t}}}G.defaultProps={mesh:{type:"object",value:null,async:!0},texture:{type:"image",value:null,async:!0},positions:{type:"object",value:null,optional:!0},colors:{type:"object",value:null,optional:!0},sizeScale:{type:"number",value:1,min:0},_instanced:!0,wireframe:!1,material:!0,getPosition:{type:"accessor",arrow:!0,constantTypes:["array"],value:F},getColor:{type:"accessor",arrow:!0,value:N},getOrientation:{type:"accessor",arrow:"row",value:[0,0,0]},getScale:{type:"accessor",arrow:"row",value:[1,1,1]},getTranslation:{type:"accessor",arrow:"row",value:[0,0,0]},getTransformMatrix:{type:"accessor",arrow:"row",value:[]},textureParameters:{type:"object",ignore:!0,value:null}},G.layerName="SimpleMeshLayer";let U=G},37151(t,e,o){o.d(e,{l:()=>i});function i(t){let e=t?.POSITION;if(!e||!("value"in e)||!e.value.length)return null;let o=1/0,i=1/0,s=1/0,r=-1/0,n=-1/0,a=-1/0,l=e.value,c=l.length;for(let t=0;t<c;t+=3){let e=l[t],c=l[t+1],p=l[t+2];o=e<o?e:o,i=c<i?c:i,s=p<s?p:s,r=e>r?e:r,n=c>n?c:n,a=p>a?p:a}return[[o,i,s],[r,n,a]]}},78168(t,e,o){o.d(e,{w:()=>a});var i=o(89907),s=o(20723),r=o(96489),n=o(63484);let a={name:"phongMaterial",firstBindingSlot:0,bindingLayout:[{name:"phongMaterial",group:3}],dependencies:[s.x,i.$n],source:r.X,vs:n.X,fs:n.l,defines:{LIGHTING_FRAGMENT:!0},uniformTypes:{unlit:"i32",ambient:"f32",diffuse:"f32",shininess:"f32",specularColor:"vec3<f32>"},defaultUniforms:{unlit:!1,ambient:.35,diffuse:.6,shininess:32,specularColor:[38.25,38.25,38.25]},getUniforms:t=>({...a.defaultUniforms,...t})}},84506(t,e,o){o.d(e,{K:()=>i});let i={name:"normalTransform",vs:`
vec3 normalTransform_direction(mat3 transform, vec3 normal) {
  mat3 cofactors = mat3(
    cross(transform[1], transform[2]),
    cross(transform[2], transform[0]),
    cross(transform[0], transform[1])
  );
  vec3 direction = cofactors * normal;
  return dot(transform[0], cofactors[0]) < 0.0 ? -direction : direction;
}
`,source:`
fn normalTransform_direction(transform: mat3x3f, normal: vec3f) -> vec3f {
  let cofactors = mat3x3f(
    cross(transform[1], transform[2]),
    cross(transform[2], transform[0]),
    cross(transform[0], transform[1])
  );
  let direction = cofactors * normal;
  return select(direction, -direction, dot(transform[0], cofactors[0]) < 0.0);
}
`}}}]);