/** Preparation happens on the device; the server still validates the final file. */
export const MAX_PHOTO_BYTES=25*1024*1024;
export const MAX_UPLOAD_BYTES=4*1024*1024;
export const imageAccept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";
export const fileSize=(bytes:number)=>bytes>=1024*1024?`${(bytes/1024/1024).toFixed(1).replace('.',',')} Mo`:`${Math.max(1,Math.round(bytes/1024))} Ko`;

export async function prepareImage(file:File,signal:AbortSignal){
 if(!file.size)throw Error("Cette photo est vide. Choisissez un autre fichier.");
 if(file.size>MAX_PHOTO_BYTES)throw Error("Choisissez une photo de 25 Mo maximum.");
 const formats:Record<string,string>={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",heic:"image/heic",heif:"image/heif"};
 const mime=file.type||formats[file.name.split('.').pop()?.toLowerCase()||""];
 if(!Object.values(formats).includes(mime))throw Error("Choisissez une photo JPG, PNG ou WebP.");
 const url=URL.createObjectURL(file),img=new Image();
 try{
  await new Promise<void>((resolve,reject)=>{
   const aborted=()=>{img.src="";reject(new DOMException("Import annulé","AbortError"));};
   signal.addEventListener("abort",aborted,{once:true});
   img.onload=()=>{signal.removeEventListener("abort",aborted);resolve();};
   img.onerror=()=>{signal.removeEventListener("abort",aborted);reject(Error(/hei[cf]/.test(mime)?"Ce navigateur ne peut pas ouvrir cette photo HEIC. Choisissez une copie JPG ou PNG.":"Cette image ne peut pas être ouverte. Choisissez une autre photo."));};
   if(signal.aborted){aborted();return;}img.src=url;
  });
  signal.throwIfAborted();
  const longest=Math.max(img.naturalWidth,img.naturalHeight);
  if(!longest)throw Error("Les dimensions de cette image sont invalides.");
  if(longest<=2400&&file.size<=2*1024*1024&&!/hei[cf]/.test(mime))return {file:file.type?file:new File([file],file.name,{type:mime}),width:img.naturalWidth,height:img.naturalHeight};
  const canvas=document.createElement("canvas"),context=canvas.getContext("2d");
  if(!context)throw Error("La préparation de la photo a échoué. Réessayez avec une image plus petite.");
  let scale=Math.min(1,2400/longest),blob:Blob|null=null;
  try{
   for(let attempt=0;attempt<4;attempt++){
    signal.throwIfAborted();canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    context.drawImage(img,0,0,canvas.width,canvas.height);
    blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,mime==="image/jpeg"?"image/jpeg":"image/webp",attempt===0?.88:.78));
    if(!blob)throw Error("Impossible de préparer cette photo. Choisissez une autre image.");
    if(blob.size<=2*1024*1024)break;scale*=.75;
   }
   signal.throwIfAborted();
   if(!blob||blob.size>MAX_UPLOAD_BYTES)throw Error("Cette photo reste trop volumineuse. Choisissez une version plus petite.");
   const ext=blob.type==="image/jpeg"?"jpg":blob.type==="image/webp"?"webp":"png";
   return {file:new File([blob],file.name.replace(/\.[^.]+$/,"")+"."+ext,{type:blob.type}),width:canvas.width,height:canvas.height};
  }finally{canvas.width=canvas.height=1;}
 }finally{img.src="";URL.revokeObjectURL(url);}
}

export function uploadAdminFile(file:File,signal:AbortSignal,onProgress:(progress:number)=>void=()=>{}){
 if(file.size>MAX_UPLOAD_BYTES)return Promise.reject(Error("Le fichier à envoyer dépasse 4 Mo."));
 return new Promise<{url:string;warning?:string}>((resolve,reject)=>{
  const xhr=new XMLHttpRequest(),form=new FormData();form.set("file",file);
  const abort=()=>xhr.abort(),done=()=>signal.removeEventListener("abort",abort);
  xhr.open("POST","/api/admin/upload");xhr.timeout=60000;
  xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.round(e.loaded/e.total*100));};
  xhr.onload=()=>{
   done();let data:{url?:string;message?:string;warning?:string}={};try{data=JSON.parse(xhr.responseText);}catch{}
   if(xhr.status>=200&&xhr.status<300&&data.url){resolve({url:data.url,warning:data.warning});return;}
   reject(Error(xhr.status===413?"La photo est trop volumineuse. Choisissez une image plus petite.":xhr.status===401||xhr.status===403?"Votre session a expiré ou vos droits sont insuffisants. Reconnectez-vous puis réessayez.":data.message||"L’import n’a pas abouti. Réessayez dans un instant."));
  };
  xhr.onerror=()=>{done();reject(Error("La connexion a été interrompue. Vérifiez votre réseau puis réessayez."));};
  xhr.ontimeout=()=>{done();reject(Error("L’envoi prend trop de temps. Vérifiez votre connexion puis réessayez."));};
  xhr.onabort=()=>{done();reject(new DOMException("Import annulé","AbortError"));};
  if(signal.aborted){reject(new DOMException("Import annulé","AbortError"));return;}
  signal.addEventListener("abort",abort,{once:true});xhr.send(form);
 });
}
