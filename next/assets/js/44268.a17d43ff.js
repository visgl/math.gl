"use strict";(self.webpackChunkproject_website=self.webpackChunkproject_website||[]).push([["44268"],{42621(t,e,o){o.d(e,{A:()=>n});var i=o(60616),r=o(21992);function n(t,e,{showTitle:o=!1}={}){let s=e.ownerDocument.createElement("div");s.dataset.panelHost="",s.style.minWidth="0",e.append(s);let a=!1,l=t=>{a||(0,i.XX)(t?(0,i.h)(r.U,{panel:t,key:t.id},[(0,i.h)("section",{style:{display:"flex",flexDirection:"column",gap:"8px"}},[o&&t.title?(0,i.h)("header",{style:{fontSize:"12px",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.04em",color:"var(--button-text, rgb(24, 24, 26))"}},t.title):null,(0,i.h)("div",{style:{display:"flex",flexDirection:"column",gap:"8px"}},t.content)])]):null,s)};return l(t),{setPanel:l,finalize:()=>{a||(a=!0,(0,i.XX)(null,s),s.remove())}}}},79091(t,e,o){o.d(e,{A:()=>S});var i=o(28810),r=o(46487),n=o(84175),s=o(83895),a=o(7914),l=o(88599),p=o(8994),c=o(46147),u=o(31785),d=o(19679);class h{constructor(t){this.device=t,this.resources=[],this.attributes={},this.indices=null,this.vertexCount=0,this.version=0,this.loading=!1,this.bounds=null}async update(t,e,i,r){let n=++this.version;this.loading=!0;let s=[];try{if(t.imageMapping){let{createMappedBitmapMesh:i}=await Promise.all([o.e("21893"),o.e("6810"),o.e("19233")]).then(o.bind(o,32792));t=i({...t,bounds:t.bounds??[1,0,0,1]},e.resolution)}if(!t.positions||!t.texCoords)throw Error("Bitmap positions require texCoords");for(let e of[t.positions,t.texCoords,t.indices])if(e&&e.data.length>1)throw Error("Bitmap meshes require single chunks");let r=null,a={};for(let i of["positions","texCoords"]){let n=t[i];if(n instanceof u.M){if(!("positions"===i?["float32x2","float32x3"]:["float32x2"]).includes(n.format))throw Error(`Invalid bitmap ${i} format`);if("positions"===i&&e.transform)throw Error("Bitmap GPU positions cannot be preprojected");a[i]=n}else{let{ArrowConverter:t}=await Promise.all([o.e("21893"),o.e("6810"),o.e("20609")]).then(o.bind(o,71933)),{DataType:l,makeVector:p}=await Promise.all([o.e("21893"),o.e("6810"),o.e("73700"),o.e("64495")]).then(o.bind(o,56498)),c=new t(this.device);if(!l.isFixedSizeList(n.type)||!("positions"===i?[2,3]:[2]).includes(n.type.listSize))throw Error(`Invalid bitmap ${i} format`);let u=await c.convert(p(n.data),{name:i,semantic:"positions"===i?"position":"numeric",format:"positions"===i?"float32x3":"float32x2",fp64:"positions"===i&&e.fp64,..."positions"===i&&{transform:t=>{r??(r=[[1/0,1/0,1/0],[-1/0,-1/0,-1/0]]);for(let e=0;e<3;e++)r[0][e]=Math.min(r[0][e],t[e]??0),r[1][e]=Math.max(r[1][e],t[e]??0);return e.transform?e.transform(t):t}}});s.push(u),a[i]=u.vector,"positions"===i&&u.residualVector&&(a.positions64Low=u.residualVector)}}a.positions64Low??(a.positions64Low=new d.z({format:"float32x3",value:new Float32Array(3)}));let l=a.positions.length;if(a.texCoords.length!==l)throw Error("Bitmap position and texCoord lengths must match");let h=null;if(t.indices instanceof u.M)h=t.indices;else if(t.indices){let{DataType:e,makeVector:i}=await Promise.all([o.e("21893"),o.e("6810"),o.e("73700"),o.e("64495")]).then(o.bind(o,56498)),r=t.indices;if(!e.isInt(r.type)||r.type.isSigned||![16,32].includes(r.type.bitWidth))throw Error("Bitmap indices must be uint16 or uint32");let n=i(r.data),a=16===r.type.bitWidth?new Uint16Array(n.length):new Uint32Array(n.length);for(let t=0;t<n.length;t++){let e=n.get(t);if(null===e||e>=l)throw Error("Invalid bitmap index");a[t]=e}let c=16===r.type.bitWidth?"uint16":"uint32",d=this.device.createBuffer({data:a,usage:p.h.INDEX|p.h.COPY_DST,indexType:c});s.push(d),h=new u.M({type:"buffer",name:"indices",buffer:d,format:c,length:n.length,ownsBuffer:!1})}if(h&&(!["uint16","uint32"].includes(h.format)||h.byteStride!==("uint16"===h.format?2:4)))throw Error("Bitmap indices must be tightly packed uint16 or uint32");if(h?.data[0]){let t=h.data[0],e=t.buffer instanceof c.kL?t.buffer.buffer:t.buffer;if(!(e.usage&p.h.INDEX)||e.indexType!==h.format||t.byteOffset%h.byteStride)throw Error("Bitmap index buffer metadata must match its vector")}if((h?.length??l)%3)throw Error("Bitmap meshes require complete triangles");if(n!==this.version)return void s.forEach(t=>t.destroy());let f=this.resources;this.resources=s,this.attributes=a,this.indices=h,this.vertexCount=l,this.bounds=l?r:null,this.loading=!1,i(),f.forEach(t=>t.destroy())}catch(t){s.forEach(t=>t.destroy()),n===this.version&&(this.loading=!1,r(t),n===this.version&&i())}}getVertexCount(){return this.vertexCount}bind(t){if(!this.attributes.positions)return;let e=[];for(let[t,o]of Object.entries(this.attributes))o instanceof u.M&&e.push({name:t,stepMode:"vertex",byteStride:o.byteStride,attributes:[{attribute:t,format:o.format,byteOffset:0}]});t.setGeometryVectors(this.attributes,e),t.setIndexVector(this.indices),t.setVertexCount(this.vertexCount)}destroy(){this.version++,this.resources.forEach(t=>t.destroy()),this.resources=[]}}var f=o(73598),g=o(29719),m=o(49712),v=o(6053);let b=`\
layout(std140) uniform bitmapUniforms {
  vec4 bounds;
  float coordinateConversion;
  float desaturate;
  vec3 tintColor;
  vec4 transparentColor;
} bitmap;
`,C={name:"bitmap",source:`
struct BitmapUniforms {
  bounds: vec4<f32>,
  coordinateConversion: f32,
  desaturate: f32,
  tintColor: vec3<f32>,
  transparentColor: vec4<f32>,
};

@group(0) @binding(auto) var<uniform> bitmap: BitmapUniforms;
@group(0) @binding(auto) var bitmapTexture: texture_2d<f32>;
@group(0) @binding(auto) var bitmapTextureSampler: sampler;
`,vs:b,fs:b,uniformTypes:{bounds:"vec4<f32>",coordinateConversion:"f32",desaturate:"f32",tintColor:"vec3<f32>",transparentColor:"vec4<f32>"}},y=`\
struct Attributes {
  @location(0) positions: vec3<f32>,
  @location(1) positions64Low: vec3<f32>,
  @location(2) texCoords: vec2<f32>,
};

struct Varyings {
  @builtin(position) position: vec4<f32>,
  @location(0) vTexCoord: vec2<f32>,
  @location(1) vTexPos: vec2<f32>,
  @location(2) pickingColor: vec3<f32>,
  @location(3) pickingDepth: f32,
};

// from degrees to Web Mercator
fn lnglat_to_mercator(lnglat: vec2<f32>) -> vec2<f32> {
  let x = lnglat.x;
  let y = clamp(lnglat.y, -89.9, 89.9);
  return vec2<f32>(
    radians(x) + PI,
    PI + log(tan(PI * 0.25 + radians(y) * 0.5))
  ) * WORLD_SCALE;
}

// from Web Mercator to degrees
fn mercator_to_lnglat(xy: vec2<f32>) -> vec2<f32> {
  let position = xy / WORLD_SCALE;
  return degrees(vec2<f32>(
    position.x - PI,
    atan(exp(position.y - PI)) * 2.0 - PI * 0.5
  ));
}

fn color_desaturate(colorValue: vec3<f32>) -> vec3<f32> {
  let luminance = (colorValue.r + colorValue.g + colorValue.b) * 0.333333333;
  return mix(colorValue, vec3<f32>(luminance), bitmap.desaturate);
}

fn color_tint(colorValue: vec3<f32>) -> vec3<f32> {
  return colorValue * bitmap.tintColor;
}

fn apply_opacity(colorValue: vec3<f32>, alpha: f32) -> vec4<f32> {
  if (bitmap.transparentColor.a == 0.0) {
    return vec4<f32>(colorValue, alpha);
  }
  let blendedAlpha = alpha + bitmap.transparentColor.a * (1.0 - alpha);
  let highLightRatio = alpha / blendedAlpha;
  let blendedRGB = mix(bitmap.transparentColor.rgb, colorValue, highLightRatio);
  return vec4<f32>(blendedRGB, blendedAlpha);
}

fn getUV(position: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(
    (position.x - bitmap.bounds[0]) / (bitmap.bounds[2] - bitmap.bounds[0]),
    (position.y - bitmap.bounds[3]) / (bitmap.bounds[1] - bitmap.bounds[3])
  );
}

// Pack the top 12 bits of two normalized floats into three 8-bit values.
fn packUVsIntoRGB(uv: vec2<f32>) -> vec3<f32> {
  let uv8bit = floor(uv * 256.0);
  let uvFraction = fract(uv * 256.0);
  let uvFraction4bit = floor(uvFraction * 16.0);
  let fractions = uvFraction4bit.x + uvFraction4bit.y * 16.0;
  return vec3<f32>(uv8bit, fractions) / 255.0;
}

@vertex
fn vertexMain(attributes: Attributes) -> Varyings {
  var output: Varyings;
  geometry.worldPosition = attributes.positions;
  geometry.uv = attributes.texCoords;
  geometry.pickingColor = picking_getPickingColorFromIndex(0u);

  let projectedPosition = project_position_to_clipspace_and_commonspace(
    attributes.positions,
    attributes.positions64Low,
    vec3<f32>(0.0)
  );
  geometry.position = projectedPosition.commonPosition;
  output.position = projectedPosition.clipPosition;
  output.vTexCoord = attributes.texCoords;
  output.vTexPos = vec2<f32>(0.0);
  output.pickingColor = geometry.pickingColor;

  if (bitmap.coordinateConversion < -0.5) {
    output.vTexPos = geometry.position.xy + project.commonOrigin.xy;
  } else if (bitmap.coordinateConversion > 0.5) {
    output.vTexPos = geometry.worldPosition.xy;
  }

  DECKGL_FILTER_GL_POSITION(&output.position, geometry);
  output.pickingDepth = output.position.z / output.position.w;

  return output;
}

@fragment
fn fragmentMain(input: Varyings) -> @location(0) vec4<f32> {
  var uv = input.vTexCoord;
  if (bitmap.coordinateConversion < -0.5) {
    uv = getUV(mercator_to_lnglat(input.vTexPos));
  } else if (bitmap.coordinateConversion > 0.5) {
    uv = getUV(lnglat_to_mercator(input.vTexPos));
  }

  let bitmapColor = textureSample(bitmapTexture, bitmapTextureSampler, uv);
  var fragColor = apply_opacity(
    color_tint(color_desaturate(bitmapColor.rgb)),
    bitmapColor.a * layer.opacity
  );

  geometry.uv = uv;

  fragmentGeometry.uv = geometry.uv;

  if (picking.isActive > 0.5) {
    if (picking.isAttribute > 0.5) {
      var extensionColor = vec4<f32>(input.pickingDepth, 0.0, 0.0, 1.0);
      DECKGL_FILTER_COLOR(&extensionColor, fragmentGeometry);
      // Color filters may discard, but must not alter the picking payload.
      return vec4<f32>(input.pickingDepth, 0.0, 0.0, 1.0);
    }
    var extensionColor = vec4<f32>(packUVsIntoRGB(uv), 1.0);
    DECKGL_FILTER_COLOR(&extensionColor, fragmentGeometry);
    // Color filters may discard, but must not alter the picking payload.
    return vec4<f32>(packUVsIntoRGB(uv), 1.0);
  }

  if (picking.isHighlightActive > 0.5) {
    let highlightedObjectColor = picking_normalizeColor(picking.highlightedObjectColor);
    if (picking_isColorZero(abs(input.pickingColor - highlightedObjectColor))) {
      let highLightAlpha = picking.highlightColor.a;
      let blendedAlpha = highLightAlpha + fragColor.a * (1.0 - highLightAlpha);
      if (blendedAlpha > 0.0) {
        let highLightRatio = highLightAlpha / blendedAlpha;
        fragColor = vec4<f32>(
          mix(fragColor.rgb, picking.highlightColor.rgb, highLightRatio),
          blendedAlpha
        );
      } else {
        fragColor = vec4<f32>(fragColor.rgb, 0.0);
      }
    }
  }

  DECKGL_FILTER_COLOR(&fragColor, fragmentGeometry);
  return deckgl_premultiplied_alpha(fragColor);
}
`,x=`\
#version 300 es
#define SHADER_NAME bitmap-layer-vertex-shader

in vec2 texCoords;
in vec3 positions;
in vec3 positions64Low;

out vec2 vTexCoord;
out vec2 vTexPos;

const vec3 pickingColor = vec3(1.0, 0.0, 0.0);

void main(void) {
  geometry.worldPosition = positions;
  geometry.uv = texCoords;
  geometry.pickingColor = pickingColor;

  gl_Position = project_position_to_clipspace(positions, positions64Low, vec3(0.0), geometry.position);
  DECKGL_FILTER_GL_POSITION(gl_Position, geometry);

  vTexCoord = texCoords;

  if (bitmap.coordinateConversion < -0.5) {
    vTexPos = geometry.position.xy + project.commonOrigin.xy;
  } else if (bitmap.coordinateConversion > 0.5) {
    vTexPos = geometry.worldPosition.xy;
  }

  vec4 color = vec4(0.0);
  DECKGL_FILTER_COLOR(color, geometry);
}
`,_=`
vec3 packUVsIntoRGB(vec2 uv) {
  // Extract the top 8 bits. We want values to be truncated down so we can add a fraction
  vec2 uv8bit = floor(uv * 256.);

  // Calculate the normalized remainders of u and v parts that do not fit into 8 bits
  // Scale and clamp to 0-1 range
  vec2 uvFraction = fract(uv * 256.);
  vec2 uvFraction4bit = floor(uvFraction * 16.);

  // Remainder can be encoded in blue channel, encode as 4 bits for pixel coordinates
  float fractions = uvFraction4bit.x + uvFraction4bit.y * 16.;

  return vec3(uv8bit, fractions) / 255.;
}
`,M=`\
#version 300 es
#define SHADER_NAME bitmap-layer-fragment-shader

#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D bitmapTexture;

in vec2 vTexCoord;
in vec2 vTexPos;

out vec4 fragColor;

/* projection utils */
const float TILE_SIZE = 512.0;
const float PI = 3.1415926536;
const float WORLD_SCALE = TILE_SIZE / PI / 2.0;

// from degrees to Web Mercator
vec2 lnglat_to_mercator(vec2 lnglat) {
  float x = lnglat.x;
  float y = clamp(lnglat.y, -89.9, 89.9);
  return vec2(
    radians(x) + PI,
    PI + log(tan(PI * 0.25 + radians(y) * 0.5))
  ) * WORLD_SCALE;
}

// from Web Mercator to degrees
vec2 mercator_to_lnglat(vec2 xy) {
  xy /= WORLD_SCALE;
  return degrees(vec2(
    xy.x - PI,
    atan(exp(xy.y - PI)) * 2.0 - PI * 0.5
  ));
}
/* End projection utils */

// apply desaturation
vec3 color_desaturate(vec3 color) {
  float luminance = (color.r + color.g + color.b) * 0.333333333;
  return mix(color, vec3(luminance), bitmap.desaturate);
}

// apply tint
vec3 color_tint(vec3 color) {
  return color * bitmap.tintColor;
}

// blend with background color
vec4 apply_opacity(vec3 color, float alpha) {
  if (bitmap.transparentColor.a == 0.0) {
    return vec4(color, alpha);
  }
  float blendedAlpha = alpha + bitmap.transparentColor.a * (1.0 - alpha);
  float highLightRatio = alpha / blendedAlpha;
  vec3 blendedRGB = mix(bitmap.transparentColor.rgb, color, highLightRatio);
  return vec4(blendedRGB, blendedAlpha);
}

vec2 getUV(vec2 pos) {
  return vec2(
    (pos.x - bitmap.bounds[0]) / (bitmap.bounds[2] - bitmap.bounds[0]),
    (pos.y - bitmap.bounds[3]) / (bitmap.bounds[1] - bitmap.bounds[3])
  );
}

${_}

void main(void) {
  vec2 uv = vTexCoord;
  if (bitmap.coordinateConversion < -0.5) {
    vec2 lnglat = mercator_to_lnglat(vTexPos);
    uv = getUV(lnglat);
  } else if (bitmap.coordinateConversion > 0.5) {
    vec2 commonPos = lnglat_to_mercator(vTexPos);
    uv = getUV(commonPos);
  }
  vec4 bitmapColor = texture(bitmapTexture, uv);

  fragColor = apply_opacity(color_tint(color_desaturate(bitmapColor.rgb)), bitmapColor.a * layer.opacity);

  geometry.uv = uv;
  DECKGL_FILTER_COLOR(fragColor, geometry);

  if (bool(picking.isActive) && !bool(picking.isAttribute)) {
    // Since instance information is not used, we can use picking color for pixel index
    fragColor.rgb = packUVsIntoRGB(uv);
  }
}
`,w=[255,255,255],A=[0,0,0,0];class P extends i.A{getShaders(){return super.getShaders({vs:x,fs:M,source:y,modules:[r.A,n.A,s.Ay,C]})}getNumInstances(){return this.state?.typedMesh?.getVertexCount()??super.getNumInstances()}get isLoaded(){return!this.state?.typedMesh?.loading&&super.isLoaded}getBounds(){if(!this.state?.typedMesh)return super.getBounds();if(this.state.typedMesh.bounds)return this.state.typedMesh.bounds;let{bounds:t}=this.props;return T(t)?[[Math.min(t[0],t[2]),Math.min(t[1],t[3]),0],[Math.max(t[0],t[2]),Math.max(t[1],t[3]),0]]:[0,1].map(e=>[0,1,2].map(o=>Math[e?"max":"min"](...t.map(t=>t[o]||0))))}finalizeState(t){super.finalizeState(t),this.state.typedMesh?.destroy()}initializeState(){this.initializeMeshAttributes()}initializeMeshAttributes(){this.getAttributeManager().add({indices:{size:1,isIndexed:!0,update:t=>t.value=this.state.mesh.indices,noAlloc:!0},positions:{size:3,type:"float64",fp64:this.use64bitPositions(),...this.usePositionTransforms(),update:function(t){let{positions:e,projectedPositions:o}=this.state.mesh;if(o){t.value=o;return}let{transform:i}=t.settings;if(!i){t.value=e;return}let r=new Float64Array(e.length);for(let t=0;t<e.length;t+=3)r.set(i.call(this,e.subarray(t,t+3)),t);t.value=r},noAlloc:!0},texCoords:{size:2,update:t=>t.value=this.state.mesh.texCoords,noAlloc:!0}})}updateState(t){var e;if((e=this.props).positions||e.texCoords||e.indices||e.imageMapping){if(this.props._projectionTolerance)throw Error("_projectionTolerance is not supported with bitmap mesh inputs");this.updateMeshState(t);return}let{props:o,oldProps:i,changeFlags:r}=t,n=!!this.state.typedMesh;n&&(this.state.model?.destroy(),this.state.typedMesh.destroy(),this.state.typedMesh=void 0,this.initializeMeshAttributes());let s=this.getAttributeManager();(n||r.extensionsChanged)&&(this.state.model?.destroy(),this.state.model=this._getModel(),s.invalidateAll());let l=this.getSubdivisionStep();if(n||o.bounds!==i.bounds||r.projectionChanged||this.state.subdivisionStep!==l||o._projectionTolerance!==i._projectionTolerance||this.state.preproject&&(!(0,a.b)(o.modelMatrix,i.modelMatrix,1)||!(0,a.b)(o.coordinateOrigin,i.coordinateOrigin,1))){let t=this.state.mesh,e=this._createMesh();for(let o in this.state.model.setVertexCount(e.vertexCount),e)t&&t[o]!==e[o]&&s.invalidate(o);this.setState({mesh:e,subdivisionStep:l,...this._getCoordinateUniforms()})}else o._imageCoordinateSystem!==i._imageCoordinateSystem&&this.setState(this._getCoordinateUniforms())}updateMeshState({props:t,oldProps:e,changeFlags:o}){let i=!this.state.typedMesh,r=this.getSubdivisionStep();if(i&&(this.getAttributeManager().remove(["indices","positions","texCoords"]),this.state.typedMesh=new h(this.context.device)),(i||o.extensionsChanged)&&(this.state.model?.destroy(),this.state.model=new l.A(this.context.device,{...this.getShaders(),id:this.props.id,topology:"triangle-list",isInstanced:!1,inferDrawCount:"no",vertexCount:0}),this.state.typedMesh.bind(this.state.model),this.getAttributeManager().invalidateAll()),i||this.state.subdivisionStep!==r||o.projectionChanged||(this.state.preproject||t.imageMapping&&!t.imageMapping.positionCRS)&&(!(0,a.b)(t.modelMatrix,e.modelMatrix,1)||!(0,a.b)(t.coordinateOrigin,e.coordinateOrigin,1))||t.positions!==e.positions||t.texCoords!==e.texCoords||!(0,a.b)(t.imageMapping,e.imageMapping,-1)||t.imageMapping&&!t.positions&&!(0,a.b)(t.bounds,e.bounds,-1)||t.indices!==e.indices){this.setState({subdivisionStep:r});let{imageMapping:e}=t;this.state.typedMesh.update(e&&!e.positionCRS?{...t,imageMapping:{...e,positionCRS:this.getMappingPositionCRS()}}:t,{transform:this.usePositionTransforms().transform?.bind(this),fp64:this.use64bitPositions(),resolution:r},()=>{this.state.typedMesh.bind(this.state.model),this.getAttributeManager().invalidateAll(),this.setState({coordinateConversion:0,bounds:[0,0,0,0]}),this.setNeedsUpdate()},t=>this.raiseError(t,"preparing bitmap mesh"))}}getMappingPositionCRS(){let{coordinateSystem:t,coordinateOrigin:e,modelMatrix:o}=this.props,i=this.internalState?.sourceCrs;if(!(!i||o||e?.some(t=>0!==t)||"string"==typeof t&&t.toLowerCase().endsWith("-offsets")))return"WGS84"===i.signature?"EPSG:4326":"globe"===t?i.signature:t}getPickingInfo(t){let{image:e}=this.props,o=t.info;if(!o.color||!e)return o.bitmap=null,o;let{width:i,height:r}=e;o.index=0;let n=function(t){let[e,o,i]=t;return[(e+(15&i)/16)/256,(o+(240&i)/256)/256]}(o.color);return o.bitmap={size:{width:i,height:r},uv:n,pixel:[Math.floor(n[0]*i),Math.floor(n[1]*r)]},o}disablePickingIndex(){this.setState({disablePicking:!0})}restorePickingColors(){this.setState({disablePicking:!1})}_updateAutoHighlight(t){super._updateAutoHighlight({...t,color:this.encodePickingColor(0)})}_createMesh(){let{bounds:t}=this.props,e=t;T(t)&&(e=[[t[0],t[1]],[t[0],t[3]],[t[2],t[3]],[t[2],t[1]]]);let o=this.props._projectionTolerance,i=this.usePositionTransforms().transform?.bind(this);if(o&&!i)throw Error("_projectionTolerance requires a preprojecting viewport");let r=o?(0,v.A)(this.state.packedCrs):null;if(o&&!r)throw Error("_projectionTolerance requires projected coordinates with linear units");return(0,m.A)(e,this.getSubdivisionStep(),o?{transform:i,tolerance:o,scale:r}:void 0)}_getModel(){let t="webgpu"===this.context.device.type?this.getAttributeManager().getBufferLayouts({isInstanced:!1}).filter(t=>"indices"!==t.name):this.getAttributeManager().getBufferLayouts();return new l.A(this.context.device,{...this.getShaders(),id:this.props.id,bufferLayout:t,topology:"triangle-list",isInstanced:!1})}getUniformTransitionValue(t,e){return"tintColor"===t?this.decodeTintColor(e):"transparentColor"===t?this.decodeTransparentColor(e):super.getUniformTransitionValue(t,e)}decodeTintColor(t){return(0,f.sC)(t,!this.usesNormalizedColors()||t===w)}decodeTransparentColor(t){return(0,f.jI)(t,!this.usesNormalizedColors()||t===A)}draw(t){let{shaderModuleProps:e}=t,{model:o,coordinateConversion:i,bounds:r,disablePicking:n}=this.state,{image:s,desaturate:a,transparentColor:l,tintColor:p}=this.props;if((!e.picking.isActive||!n)&&s&&o){let e={bitmapTexture:s,bounds:r,coordinateConversion:i,desaturate:a,tintColor:this.isUniformTransitionValue("tintColor")?p:this.decodeTintColor(p),transparentColor:this.isUniformTransitionValue("transparentColor")?l:this.decodeTransparentColor(l)};o.shaderInputs.setProps({bitmap:e}),o.draw(this.context.renderPass,this.getModelDrawOptions(o,t))}}_getCoordinateUniforms(){let{_imageCoordinateSystem:t}=this.props;if(!this.state.preproject&&"default"!==t){let{bounds:e}=this.props;if(!T(e))throw Error("_imageCoordinateSystem only supports rectangular bounds");let o=this.context.viewport.isGeospatial&&this.context.viewport.crs?.signature!=="OSMTile512"?"lnglat":"cartesian";if("lnglat"==(t="lnglat"===t?"lnglat":"cartesian")&&"cartesian"===o)return{coordinateConversion:-1,bounds:e};if("cartesian"===t&&"lnglat"===o){let t=(0,g.Gw)([e[0],e[1]]),o=(0,g.Gw)([e[2],e[3]]);return{coordinateConversion:1,bounds:[t[0],t[1],o[0],o[1]]}}}return{coordinateConversion:0,bounds:[0,0,0,0]}}}P.layerName="BitmapLayer",P.defaultProps={imageMapping:{type:"object",value:null,compare:-1},positions:{type:"object",value:null,compare:!1},texCoords:{type:"object",value:null,compare:!1},indices:{type:"object",value:null,compare:!1},image:{type:"image",value:null,async:!0},bounds:{type:"array",value:[1,0,0,1],compare:!0},_imageCoordinateSystem:"default",_projectionTolerance:{type:"number",value:0,min:0},desaturate:{type:"number",min:0,max:1,value:0},transparentColor:{type:"color",value:A},tintColor:{type:"color",value:w},textureParameters:{type:"object",ignore:!0,value:null}};let S=P;function T(t){return Number.isFinite(t[0])}},49712(t,e,o){o.d(e,{A:()=>function t(e,o,i){if(i)return function(e,o,{transform:i,tolerance:n,scale:s}){let l=t(e,o),p=Float64Array.from(l.texCoords);for(let t=1;t<p.length;t+=2)p[t]=1-p[t];let c=(0,r.T)({positions:p,indices:l.indices},{size:2,targetSize:3,tolerance:n,transform:t=>{let o=a(e,t[0],t[1]);return i([o[0],o[1],o[2]??0]).map((t,e)=>t*s[e])}}),u=c.sourcePositions.length/2,d=new Float64Array(3*u),h=new Float32Array(2*u);for(let t=0;t<u;t++){let o=c.sourcePositions[2*t],i=c.sourcePositions[2*t+1],r=a(e,o,i);d.set([r[0],r[1],r[2]??0],3*t),h.set([o,1-i],2*t)}return{vertexCount:c.indices.length,positions:d,projectedPositions:c.positions.map((t,e)=>t/s[e%3]),indices:c.indices,texCoords:h}}(e,o,i);if(!o){var l=e;let t=new Float64Array(12);for(let e=0;e<l.length;e++)t[3*e+0]=l[e][0],t[3*e+1]=l[e][1],t[3*e+2]=l[e][2]||0;return{vertexCount:6,positions:t,indices:n,texCoords:s}}let p=Math.max(Math.abs(e[0][0]-e[3][0]),Math.abs(e[1][0]-e[2][0])),c=Math.max(Math.abs(e[1][1]-e[0][1]),Math.abs(e[2][1]-e[3][1])),u=Math.ceil(p/o)+1,d=Math.ceil(c/o)+1,h=(u-1)*(d-1)*6,f=new Uint32Array(h),g=new Float32Array(u*d*2),m=new Float64Array(u*d*3),v=0,b=0;for(let t=0;t<u;t++){let o=t/(u-1);for(let i=0;i<d;i++){let r=i/(d-1),n=a(e,o,r);m[3*v+0]=n[0],m[3*v+1]=n[1],m[3*v+2]=n[2]||0,g[2*v+0]=o,g[2*v+1]=1-r,t>0&&i>0&&(f[b++]=v-d,f[b++]=v-d-1,f[b++]=v-1,f[b++]=v-d,f[b++]=v-1,f[b++]=v),v++}}return{vertexCount:h,positions:m,indices:f,texCoords:g}}});var i=o(49105),r=o(23612);let n=new Uint32Array([0,2,1,0,3,2]),s=new Float32Array([0,1,0,0,1,0,1,1]);function a(t,e,o){return(0,i.Cc)((0,i.Cc)(t[0],t[1],o),(0,i.Cc)(t[3],t[2],o),e)}}}]);