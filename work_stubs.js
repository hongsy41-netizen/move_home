
/* ---- test stubs ---- */
var __out = [];
var console = { log:function(x){ __out.push(String(x)); } };
function elStub(){
  return {
    addEventListener:function(){}, removeEventListener:function(){},
    classList:{add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}},
    style:{}, dataset:{}, value:"", checked:false, textContent:"", innerHTML:"", hidden:false, open:false,
    setAttribute:function(){}, getAttribute:function(){return null;}, appendChild:function(){}, remove:function(){},
    focus:function(){}, querySelectorAll:function(){return [];}, querySelector:function(){return null;},
    click:function(){}, files:[], insertAdjacentHTML:function(){}
  };
}
var __els = {};
var crypto = { randomUUID:function(){ return "id-" + (Math.floor(Math.random()*1e9)); } };
var window = { crypto:crypto, addEventListener:function(){}, location:{href:""},
               matchMedia:function(){return {matches:false,addEventListener:function(){}};} };
var document = {
  getElementById:function(id){ return __els[id] || (__els[id] = elStub()); },
  querySelectorAll:function(){ return []; },
  querySelector:function(){ return elStub(); },
  createElement:function(){ return elStub(); },
  addEventListener:function(){},
  body:{ classList:{add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}}, appendChild:function(){} }
};
var localStorage = { _d:{}, getItem:function(k){ return this._d[k]===undefined?null:this._d[k]; },
  setItem:function(k,v){ this._d[k]=v; }, removeItem:function(k){ delete this._d[k]; } };
var navigator = { userAgent:"test" };
function confirm(){ return true; }
function alert(){}
