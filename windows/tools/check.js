// the lists in main.js must match what the cat code can draw, and bad settings must not get through
const fs=require('fs'),path=require('path'),assert=require('assert'),A=f=>fs.readFileSync(path.join(__dirname,'../app',f),'utf8');
const main=A('main.js'),cat=A('cat.js'),grab=(a,b)=>{const i=main.indexOf(a);return main.slice(i,main.indexOf(b,i))};
const {LOOKS,COATS,clean}=new Function(grab('const COATS=','const TRICKS')+grab('const PARTS=','const SIZES')+grab('const LOOKS=','let taking')+grab('function clean(n)','// up to 1.6')+'return{LOOKS,COATS,clean}')();
const el=()=>({style:{},getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})}),addEventListener(){},append(){},setAttribute(){}});
const wear=new Function('return '+cat.slice(cat.indexOf('const WEAR=')+11,cat.indexOf('\n  };',cat.indexOf('const WEAR='))+4))();
const hand={hat:['bow','party','crown','beanie','daisy','sprout','egg','straw'],neck:['bell','scarf','tie','bandana'],specs:['round','shades','patch','tache'],back:['knit','tang','cape','wings','pack'],tip:[]};
let n=0;for(const s in hand){const want=['',...hand[s],...Object.keys(wear[s])];n+=want.length-1;assert.deepStrictEqual([...LOOKS[s]].sort(),want.sort(),s)}
assert.strictEqual(n,54);
const look={black:{tall:.5,fat:-1,hat:'frog',hatc:'#00ff00',ears:'fold',face:'blep',tip:''},orange:{back:'wings'}};
assert.deepStrictEqual(clean({look}).look,look);assert.deepStrictEqual(clean({look:{}}).look,{});
assert.deepStrictEqual(clean({look:{black:{tall:9,fat:'x',len:null,hat:'nope',neck:5,hatc:'red;}',junk:1,constructor:1},dog:{tall:1},orange:7,white:{tail:-3}}}).look,{black:{tall:1},white:{tail:-1}});
assert.deepStrictEqual(clean({names:{black:' Mo\nchi ',dog:'x',orange:5,white:'  '}}).names,{black:'Mochi'});assert.deepStrictEqual(clean({bond:{black:{love:900,at:5,junk:1},white:{love:'x',at:1}}}).bond,{black:{love:100,at:5}});
for(const bad of[null,1,'x',[]])assert.ok(!Object.keys(clean({look:bad}).look||{}).length);
assert.ok(!('look'in clean({coats:['black'],size:1})));
console.log('ok',n,'accessories,',Object.keys(COATS).length,'cats');
const mouse=new Function('WIN','require',grab('let isDown=','/* ---------- leave')+'return [isDown(),wheel(),wheelOn(),wheelOff(),isFull(),onText(),lastInput()]');
assert.deepStrictEqual(mouse(true,()=>({wheel:()=>42,full:()=>true,onText:1})),[false,42,undefined,undefined,true,false,0]);
const html=A('../../index.html'),embed=new Function('opt','cat',html.slice(html.indexOf('function embedOptions()'),html.indexOf('const snippet='))+'return embedOptions()');
const name='</script>&\u2028\u2029',values={black:name,dog:'x'};
const json=embed({names:values,tint:values,look:values,bond:{},bare:true},{all:COATS});
assert.ok(!/[<>&\u2028\u2029]/.test(json));
assert.deepStrictEqual(JSON.parse(json),{names:{black:name},tint:{black:name},look:{black:name}});
