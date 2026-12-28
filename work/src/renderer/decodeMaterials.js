// Each material can start several large image decodes. Keep both the
// transient byte copies and decoder workspaces bounded on phones.
export async function decodeMaterials(items,mobile,decode){
  if(!mobile)return Promise.all(items.map(decode));
  const results=new Array(items.length);
  let next=0;
  async function take(){
    while(next<items.length){
      const i=next++;
      try{results[i]=await decode(items[i])}
      catch(error){next=items.length;throw error}
    }
  }
  await Promise.all([take(),take()]);
  return results;
}
