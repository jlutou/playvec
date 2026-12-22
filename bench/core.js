// This benchmark assumes the same element order and parent tree.
export function delta(ref,actual){
 if(ref.length!==actual.length)throw Error('tree length changed')
 return ref.flatMap((e,i)=>{
 const other=actual[i]
 if(e.tag!==other.tag)throw Error('tag order changed')
 const d={}
 for(const k of ['x','y','w','h','fg','bg'])if(e[k]!==other[k])d[k]=[e[k],other[k]]
 return Object.keys(d).length?[[i,e.tag,d]]:[]
 })
}
export function apply(html,patch){
 if(!patch||typeof patch.before!=='string'||typeof patch.after!=='string')return null
 const {before,after}=patch
 const valid=/^[a-z-]+:(?:\d+(?:\.\d+)?px|#[a-fA-F0-9]{6})$/
 if(!valid.test(before)||!valid.test(after)||before.split(':')[0]!==after.split(':')[0]||before===after)return null
 const pos=html.indexOf(before)
 if(pos<0||pos>=html.indexOf('</style>')||pos!==html.lastIndexOf(before)||!'{;'.includes(html[pos-1])||!';}'.includes(html[pos+before.length]))return null
 return html.replace(before,after)
}
