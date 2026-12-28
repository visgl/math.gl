"use strict";(self.webpackChunkproject_website=self.webpackChunkproject_website||[]).push([["87979"],{82342(e,t,o){o.d(t,{A:()=>K});var s=o(2555),i=o(11917),r=o(53031),n=o(87983),a=o(78168),l=o(84047),c=o(56808),m=o(72594),u=o(25359),p=o(55861),h=o(84506),d=o(85258),g=o(48877),f=o(61467),v=o(52648),y=o(42103);let M=Math.PI/180,x=new Float32Array(16),C=new Float32Array(12);function b(e,t,o){let s=t[0]*M,i=t[1]*M,r=t[2]*M,n=Math.sin(r),a=Math.sin(s),l=Math.sin(i),c=Math.cos(r),m=Math.cos(s),u=Math.cos(i),p=o[0],h=o[1],d=o[2];e[0]=p*u*m,e[1]=p*l*m,e[2]=-(p*a),e[3]=h*(-l*c+u*a*n),e[4]=h*(u*c+l*a*n),e[5]=h*m*n,e[6]=d*(l*n+u*a*c),e[7]=d*(-u*n+l*a*c),e[8]=d*m*c}function _(e){return e[0]=e[0],e[1]=e[1],e[2]=e[2],e[3]=e[4],e[4]=e[5],e[5]=e[6],e[6]=e[8],e[7]=e[9],e[8]=e[10],e[9]=e[12],e[10]=e[13],e[11]=e[14],e.subarray(0,12)}let w={size:12,accessor:["getOrientation","getScale","getTranslation","getTransformMatrix"],shaderAttributes:{instanceModelMatrixCol0:{size:3,elementOffset:0},instanceModelMatrixCol1:{size:3,elementOffset:3},instanceModelMatrixCol2:{size:3,elementOffset:6},instanceTranslation:{size:3,elementOffset:9}},update(e,{startRow:t,endRow:o}){let{data:s,getOrientation:i,getScale:r,getTranslation:n,getTransformMatrix:a}=this.props,l=Array.isArray(a)&&16===a.length,c=Array.isArray(r),m=Array.isArray(i),u=Array.isArray(n),p="function"==typeof a;e.constant=l||!p&&m&&c&&u;let h=e.value;if(e.constant){let t;l?(x.set(a),t=_(x)):(b(t=C,i,r),t.set(n,9)),e.value=new Float32Array(t)}else{let l=t*e.size,{iterable:d,objectInfo:g}=(0,y.X)(s,t,o);for(let e of d){let t;g.index++;let o=p?a(e,g):null;o?.length===16?(x.set(o),t=_(x)):(b(t=C,m?i:i(e,g),c?r:r(e,g)),t.set(u?n:n(e,g),9)),h[l++]=t[0],h[l++]=t[1],h[l++]=t[2],h[l++]=t[3],h[l++]=t[4],h[l++]=t[5],h[l++]=t[6],h[l++]=t[7],h[l++]=t[8],h[l++]=t[9],h[l++]=t[10],h[l++]=t[11]}}}},T=`\
layout(std140) uniform simpleMeshUniforms {
  float sizeScale;
  bool composeModelMatrix;
  bool hasTexture;
  bool flatShading;
  highp uint rowIndexOffset;
} simpleMesh;
`,P={name:"simpleMesh",source:`\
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
`,vs:T,fs:T,uniformTypes:{sizeScale:"f32",composeModelMatrix:"i32",hasTexture:"i32",flatShading:"i32",rowIndexOffset:"u32"}},I=`#version 300 es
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
`;var S=o(8994);let L=["getTransformMatrix","getOrientation","getScale","getTranslation"],E=Object.keys(w.shaderAttributes),z={positions:{attribute:"instancePositions",accessor:"getPosition",arrowAccessor:!0,semantic:"position",size:3},colors:{attribute:"instanceColors",accessor:"getColor",arrowAccessor:!0,semantic:"color",size:4}};for(let e of E)z[e]={attribute:e,accessor:e,semantic:"vector",size:3,prop:!1};var j=o(37151);function k(e){let t;if(e.positions instanceof Float32Array){let{positions:o,normals:s,texCoords:i}=e;t={positions:{value:o,size:3}},s&&(t.normals={value:s,size:3}),i&&(t.texCoords={value:i,size:2})}else t=e;let o=t.positions||t.POSITION;s.A.assert(o,'no "positions" or "POSITION" attribute in mesh');let i=o.value.length/o.size,r=t.COLOR_0||t.colors;r||(r={size:3,value:new Float32Array(3*i).fill(1)});let n=t.NORMAL||t.normals;n||(n={size:3,value:new Float32Array(3*i).fill(0)});let a=t.TEXCOORD_0||t.texCoords;return a||(a={size:2,value:new Float32Array(2*i).fill(0)}),{positions:o,colors:r,normals:n,texCoords:a}}function F(e){if(e instanceof d.V2)return e.attributes=k(e.attributes),e;if(!e.attributes)return new d.V2({topology:"triangle-list",attributes:k(e)});{let{indices:t}=e,o=t?.value,s=o instanceof Int32Array?{...t,value:new Uint32Array(o.buffer,o.byteOffset,o.length)}:t;return new d.V2({...e,indices:s,topology:"triangle-list",attributes:k(e.attributes)})}}let N=e=>e.position,G=[0,0,0,255];function R(e){return void 0===e.owner&&e.transferOwnershipTo(null),e}function D(e){if(e instanceof g.u)return!!(e.attributes.normals||e.bufferLayout?.some(e=>e.attributes?.some(e=>"normals"===e.attribute)));let t=e.attributes||e;return!!(t.NORMAL||t.normals)}class B extends i.A{getShaders(){return super.getShaders({vs:I,fs:A,source:O,defines:{TERRAIN_COVER_BEFORE_LIGHTING:!0},modules:[r.A,n.A,a.w,l.Ay,h.K,P]})}getBounds(){if(this.props._instanced)return this.state.columns?this.state.columns.getBounds():super.getBounds();let e=this.state.positionBounds;if(e)return e;let{mesh:t}=this.props;if(!t||t instanceof g.u)return null;if(!(e=t.header?.boundingBox)){let{attributes:o}=F(t);o.POSITION=o.POSITION||o.positions,e=(0,j.l)(o)}let o=this.getAttributeManager()?.getAttributes().instanceModelMatrix,s=o?.value;if(e&&s&&s.length>=12&&this.getNumInstances()>0){let t=[[1/0,1/0,1/0],[-1/0,-1/0,-1/0]],i=o.constant?1:Math.min(this.getNumInstances(),Math.floor(s.length/12));for(let o=0;o<i;o++){let i=12*o;for(let o=0;o<8;o++){let r=e[1&o][0],n=e[o>>1&1][1],a=e[o>>2&1][2];for(let e=0;e<3;e++){let o=(s[i+e]*r+s[i+e+3]*n+s[i+e+6]*a)*this.props.sizeScale+s[i+e+9];t[0][e]=Math.min(t[0][e],o),t[1][e]=Math.max(t[1][e],o)}}}e=t}let i=super.getBounds();return e&&i&&(e=e.map((e,t)=>e.map((e,o)=>e+(i[t][o]||0)))),this.state.positionBounds=e,e}initializeState(){this.initializeAccessorAttributes(),this.setState({emptyTexture:this.context.device.createTexture({data:new Uint8Array(4),width:1,height:1})})}initializeAccessorAttributes(){this.getAttributeManager().addInstanced({instancePositions:{transition:!0,type:"float64",fp64:this.use64bitPositions(),...this.usePositionTransforms(),size:3,accessor:"getPosition"},instanceColors:{type:"unorm8",transition:!0,size:this.props.colorFormat.length,accessor:"getColor",semanticType:"color",defaultValue:G},instanceModelMatrix:w})}updateState(e){let{mesh:t}=e.props;if(t instanceof g.u&&t!==e.oldProps.mesh&&function(e){if(e.indices&&e.indices.data.length>1||Object.values(e.attributes).some(e=>e&&"data"in e&&e.data.length>1))throw Error("SimpleMeshLayer GPU mesh attributes and indices must be single-chunk")}(t),Object.keys(this.resolveColumns(z)).length)return void this.updateColumnState(e);let o=this.restoreAccessorState();super.updateState(e);let{props:s,oldProps:i,changeFlags:r}=e;r.propsOrDataChanged&&(this.state.positionBounds=null),(o||s.mesh!==i.mesh||r.extensionsChanged)&&(this.state.positionBounds=null,this.state.model?.destroy(),this.state.model=void 0,s.mesh&&(this.state.model=this.getModel(s.mesh),this.setState({hasNormals:D(s.mesh)})),this.getAttributeManager().invalidateAll()),s.texture!==i.texture&&s.texture instanceof p.g&&this.setTexture(s.texture),this.state.model&&this.state.model.setTopology(this.getMeshTopology())}updateColumnState(e){let{props:t,oldProps:o,changeFlags:s}=e;if(t.extensions.length||Object.keys(t.transitions||{}).length)throw Error("SimpleMesh Arrow columns do not support extensions or transitions");let i=!this.state.columns;i&&(this.state.model?.destroy(),this.state.model=void 0,this.internalState.attributeManager?.finalize(),this.internalState.attributeManager=null,this.state.columns=new c.h(this.context.device,{...z,colors:{...z.colors,defaultColor:G}},"SimpleMesh")),(i||t.mesh!==o.mesh)&&this.updateColumnModel(t.mesh);let r=this.state.arrowModel;r&&(r.setTopology(this.getMeshTopology()),r.shaderInputs.setProps({simpleMesh:this.getTextureProps(t.texture)})),this.updateInstanceColumns(e)}getMeshTopology(){let{mesh:e,wireframe:t}=this.props;return t?"line-strip":e instanceof g.u?e.topology:"triangle-list"}updateColumnModel(e){if(this.state.arrowModel?.destroy(),this.state.ownedArrowGeometry?.destroy(),this.state.arrowModel=void 0,this.state.ownedArrowGeometry=void 0,this.state.positionBounds=null,!e)return;let t=e instanceof g.u?R(e):(0,f.M)(this.context.device,F(e));t!==e&&(this.state.ownedArrowGeometry=t),this.state.hasNormals=D(e),this.state.arrowModel=new v.X(this.context.device,{...this.getShaders(),id:this.props.id,geometry:t,bufferLayout:this.state.columns.getBufferLayouts(),isInstanced:!0,inferDrawCount:"instance"})}updateInstanceColumns({props:e,oldProps:t,changeFlags:o}){let s=L.some(o=>{let s=e[o],i=t[o];return("function"!=typeof s||"function"!=typeof i)&&!(0,m.b)(s,i,1)});this.state.columns.updateIfNeeded({props:e,oldProps:t,changeFlags:{...o,dataChanged:o.dataChanged||!!s&&"mesh transforms changed"}},{normalizedColors:this.usesNormalizedColors(),dataLoading:this.internalState.isAsyncPropLoading("data"),changed:()=>{this.setState({}),this.setNeedsUpdate()},failed:e=>this.raiseError(e,"converting Arrow columns"),prepareFallbacks:(t,o,s)=>(function(e,t,o,s,i){let r=t.data?.attributes?.instanceModelMatrix,n=r instanceof S.h?{buffer:r}:ArrayBuffer.isView(r)?{value:r}:r;if(!n){let e=L.map(e=>t[e]),i="function"!=typeof e[0]&&e[0]?.length===16||e.every(e=>Array.isArray(e)),r=i?1:s,a=new Float32Array(12*r),{objectInfo:l}=(0,y.X)(t.data);for(let t=0;t<r;t++){l.index=t;let s=o.at(t),i="function"==typeof e[0]?e[0](s,l):e[0],[r,n,c]=i?.length===16?[[],[],[]]:e.slice(1).map(e=>"function"==typeof e?e(s,l):e);a.set(function(e,t,o,s){if(e?.length===16)return _(new Float32Array(e));let i=new Float32Array(12);return b(i,t,o),i.set(s,9),i}(i,r,n,c),12*t)}n={value:a,constant:i}}if(!n.constant&&!n.buffer&&s){let t=e.createBuffer({data:n.value,usage:S.h.VERTEX|S.h.COPY_DST});i(t),n={...n,buffer:t}}return Object.fromEntries(E.map((e,t)=>[e,{...n,size:3,stride:n.stride??48,offset:(n.offset??0)+12*t}]))})(this.context.device,e,t,o,s),positionOptions:{transform:this.usePositionTransforms().transform?.bind(this),fp64:this.use64bitPositions(),requireRows:!e.positions&&e.getPosition===N&&!e.data?.attributes?.getPosition}})}restoreAccessorState(){return!!this.state.columns&&(this.state.columns.destroy(),this.state.columns=void 0,this.updateColumnModel(null),this.internalState.attributeManager=super._getAttributeManager(),this.initializeAccessorAttributes(),!0)}getModels(){return this.state?.arrowModel?[this.state.arrowModel]:super.getModels()}getNumInstances(){return this.state?.columns&&!Number.isFinite(this.props.numInstances)?this.state.columns.length:super.getNumInstances()}finalizeState(e){super.finalizeState(e),this.state.columns?.destroy(),this.state.ownedArrowGeometry?.destroy(),this.state.emptyTexture.destroy()}draw(e){let{columns:t}=this.state,o=this.state.arrowModel??this.state.model;if(!o)return;let{viewport:s,renderPass:i}=this.context,{sizeScale:r,coordinateSystem:n,_instanced:a}=this.props,l={sizeScale:r,rowIndexOffset:0,composeModelMatrix:!a||function(e,t,o=!1){return o?"cartesian"===t:t===e.crs?.signature||"cartesian"===t||"meter-offsets"===t||"default"===t&&!e.isGeospatial}(s,this.state.sourceCrs?.signature||n,!!this.state.preproject),flatShading:!this.state.hasNormals};o.shaderInputs.setProps({simpleMesh:l}),t?t.draw(o,i,e=>o.shaderInputs.setProps({simpleMesh:{rowIndexOffset:e}}),this.getModelDrawOptions(o,e),this.getNumInstances()):o.draw(i,this.getModelDrawOptions(o,e))}get isLoaded(){return!!((this.state?.model||this.state?.arrowModel)&&!this.state.columns?.loading&&super.isLoaded)}getModel(e){let t=new u.A(this.context.device,{...this.getShaders(),id:this.props.id,bufferLayout:this.getAttributeManager().getBufferLayouts(),geometry:e instanceof g.u?R(e):F(e),isInstanced:!0});return t.shaderInputs.setProps({simpleMesh:this.getTextureProps(this.props.texture)}),t}setTexture(e){let{model:t}=this.state;t&&t.shaderInputs.setProps({simpleMesh:this.getTextureProps(e)})}getTextureProps(e){let t=e||this.state.emptyTexture;return{..."webgpu"===this.context.device.type?{simpleMeshTexture:t}:{sampler:t},hasTexture:!!e}}}B.defaultProps={mesh:{type:"object",value:null,async:!0},texture:{type:"image",value:null,async:!0},positions:{type:"object",value:null,optional:!0},colors:{type:"object",value:null,optional:!0},sizeScale:{type:"number",value:1,min:0},_instanced:!0,wireframe:!1,material:!0,getPosition:{type:"accessor",arrow:!0,constantTypes:["array"],value:N},getColor:{type:"accessor",arrow:!0,value:G},getOrientation:{type:"accessor",arrow:"row",value:[0,0,0]},getScale:{type:"accessor",arrow:"row",value:[1,1,1]},getTranslation:{type:"accessor",arrow:"row",value:[0,0,0]},getTransformMatrix:{type:"accessor",arrow:"row",value:[]},textureParameters:{type:"object",ignore:!0,value:null}},B.layerName="SimpleMeshLayer";let K=B},37151(e,t,o){o.d(t,{l:()=>s});function s(e){let t=e?.POSITION;if(!t||!("value"in t)||!t.value.length)return null;let o=1/0,s=1/0,i=1/0,r=-1/0,n=-1/0,a=-1/0,l=t.value,c=l.length;for(let e=0;e<c;e+=3){let t=l[e],c=l[e+1],m=l[e+2];o=t<o?t:o,s=c<s?c:s,i=m<i?m:i,r=t>r?t:r,n=c>n?c:n,a=m>a?m:a}return[[o,s,i],[r,n,a]]}},78168(e,t,o){o.d(t,{w:()=>a});var s=o(89907),i=o(20723),r=o(96489),n=o(63484);let a={name:"phongMaterial",firstBindingSlot:0,bindingLayout:[{name:"phongMaterial",group:3}],dependencies:[i.x,s.$n],source:r.X,vs:n.X,fs:n.l,defines:{LIGHTING_FRAGMENT:!0},uniformTypes:{unlit:"i32",ambient:"f32",diffuse:"f32",shininess:"f32",specularColor:"vec3<f32>"},defaultUniforms:{unlit:!1,ambient:.35,diffuse:.6,shininess:32,specularColor:[38.25,38.25,38.25]},getUniforms:e=>({...a.defaultUniforms,...e})}},84506(e,t,o){o.d(t,{K:()=>s});let s={name:"normalTransform",vs:`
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