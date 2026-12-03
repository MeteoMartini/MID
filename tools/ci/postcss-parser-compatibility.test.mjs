import assert from 'node:assert/strict';
import {test} from 'node:test';
import postcss from 'postcss';

test('PostCSS retains unquoted URL syntax after a comma',()=>{
 const css='a{background:url(a.png),url(/b/*.png)}';
 const root=postcss.parse(css);
 assert.equal(root.first.first.value,'url(a.png),url(/b/*.png)');
 assert.equal(root.toString(),css);
});
test('PostCSS preserves a space-separated custom-property function',()=>{
 const css='a{--x:foo,url (bar(baz);qux)}';
 assert.equal(postcss.parse(css).first.first.value,'foo,url (bar(baz);qux)');
});
test('PostCSS treats uppercase unquoted URL as URL',()=>{
 const css='a{background:URL(/b/*.png)}';
 assert.equal(postcss.parse(css).first.first.value,'URL(/b/*.png)');
});
test('source map removal preserves descendant selectors for every CSS line ending',()=>{
 for(const eol of ['\n','\r\n','\r']){
  for(const annotation of ['/*# sourceMappingURL=a.map */','/*# sourceMappingURL=a.map *//*# sourceMappingURL=b.map */']){
   const result=postcss().process('a'+eol+annotation+'b{color:red}',{from:undefined,map:false});
   assert.equal(postcss.parse(result.css).first.selector.replace(/\s+/g,' '),'a b');
  }
  assert.equal(postcss().process('a{}'+eol+'/*# sourceMappingURL=a.map */',{from:undefined}).css,'a{}');
 }
});
test('finally preserves the processor result and waits for cleanup',async()=>{
 for(const plugins of [[],[()=>{}],[async()=>{}]]){
  const lazy=postcss(plugins).process('a {}',{from:undefined});
  let cleaned=false,calls=0;
  const actual=await lazy.finally(async(...args)=>{assert.deepEqual(args,[]);calls++;await Promise.resolve();cleaned=true;return 'ignored'});
  assert.equal(actual,await lazy);assert.equal(calls,1);assert.equal(cleaned,true);
 }
});
test('finally preserves syntax-error rejection',async()=>{
 for(const plugins of [[],[()=>{}],[async()=>{}]]){
  const lazy=postcss(plugins).process('a {',{from:undefined});
  assert.throws(()=>lazy.root,/Unclosed block/);
  await assert.rejects(lazy.finally(()=> 'ignored'),/Unclosed block/);
 }
});
test('long-line tokenizer errors keep visible source context',()=>{
 const css='a{b:c}\n'+'x'.repeat(300)+'{content:"\n';
 let caught;try{postcss.parse(css)}catch(error){caught=error}
 assert.ok(caught);assert.match(caught.showSourceCode(false),/content:"/);
});


test('long declaration preserves value and important flag',()=>{
 const value='x '.repeat(4000)+'tail';
 const css='a{--long:'+value+' !important}';
 const decl=postcss.parse(css).first.first;
 assert.equal(decl.value,value);
 assert.equal(decl.important,true);
 assert.equal(decl.parent.parent.toString(),css);
});
