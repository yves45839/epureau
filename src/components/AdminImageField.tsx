"use client";
import {useEffect,useId,useRef,useState} from "react";
import {useAdminUploads} from "./AdminUploads";
import {fileSize,imageAccept,prepareImage,uploadAdminFile} from "./admin-image-upload";
import AdminImageLibrary from "./AdminImageLibrary";

export default function AdminImageField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const id=useId(),input=useRef<HTMLInputElement>(null),root=useRef<HTMLDivElement>(null),operation=useRef<{controller:AbortController;finish:()=>void}|null>(null);
 const [lastFile,setLastFile]=useState<File|null>(null);
 const {begin}=useAdminUploads();
 const [busy,setBusy]=useState(false),[phase,setPhase]=useState(""),[progress,setProgress]=useState<number|null>(null),[preview,setPreview]=useState(""),[error,setError]=useState(""),[message,setMessage]=useState(""),[dragging,setDragging]=useState(false),[library,setLibrary]=useState(false),[previous,setPrevious]=useState<string|null>(null),[broken,setBroken]=useState("");
 useEffect(()=>()=>{operation.current?.controller.abort();operation.current?.finish();operation.current=null;},[]);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 const disabled=()=>Boolean(root.current?.closest("fieldset:disabled"));
 function replace(url:string){setPrevious(value);onChange(url);setError("");setBroken("");setMessage((url?"Image choisie.":"Image retirée.")+" Enregistrez le brouillon ou publiez pour appliquer le changement.");}
 async function upload(file?:File){
  if(!file||operation.current||disabled())return;
  setLastFile(file);const controller=new AbortController(),finish=begin();operation.current={controller,finish};
  setBusy(true);setError("");setMessage("");setProgress(null);setPhase("Préparation de la photo…");setPreview(URL.createObjectURL(file));
  try{
   const prepared=await prepareImage(file,controller.signal);setPhase("Envoi de la photo…");setProgress(0);
   const result=await uploadAdminFile(prepared.file,controller.signal,percent=>{setProgress(percent);if(percent===100)setPhase("Finalisation de l’import…");});
   controller.signal.throwIfAborted();replace(result.url);
   setMessage(`Image prête · ${prepared.width} × ${prepared.height} px · ${fileSize(prepared.file.size)}${prepared.file.size<file.size?` (au lieu de ${fileSize(file.size)})`:""}. Enregistrez le brouillon ou publiez pour l’afficher sur le site.${result.warning?" "+result.warning:""}`);
  }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:"L’import a échoué. Réessayez.");}
  finally{finish();if(operation.current?.controller===controller){operation.current=null;setBusy(false);setPreview("");setProgress(null);}}
 }
 function cancel(){operation.current?.controller.abort();setMessage("Import annulé. L’image précédente est conservée.");}
 return <div ref={root} className="admin-field admin-image-field" aria-busy={busy}>
  <p className="admin-image-label" id={id}>{label}</p>
  <div className={"admin-image-drop"+(dragging?" dragging":"")} onDragOver={e=>{e.preventDefault();if(!busy&&!disabled())setDragging(true);}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDragging(false);}} onDrop={e=>{e.preventDefault();setDragging(false);if(e.dataTransfer.files.length!==1){setError("Choisissez une seule image pour ce champ.");return;}void upload(e.dataTransfer.files[0]);}}>
   {preview||value?<div className="admin-image-stage">{broken===(preview||value)?<span>Aperçu indisponible. Vous pouvez remplacer cette image.</span>:<img src={preview||value} alt={"Aperçu : "+label} onError={()=>setBroken(preview||value)}/>}</div>:<div className="admin-image-placeholder"><b>Ajoutez une photo</b><span>Glissez-la ici ou choisissez un fichier ci-dessous.</span></div>}
   <div className="admin-image-actions"><button type="button" className="admin-button" disabled={busy} onClick={()=>input.current?.click()}>{value?"Remplacer l’image":"Importer une photo"}</button><button type="button" className="admin-button secondary" disabled={busy} onClick={()=>setLibrary(true)}>Choisir dans la bibliothèque</button></div>
   <input ref={input} className="admin-image-input" type="file" accept={imageAccept} aria-labelledby={id} disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";void upload(file);}}/>
   <p className="admin-image-hint">JPG, PNG ou WebP · jusqu’à 25 Mo avant optimisation. Les grandes photos sont réduites automatiquement.</p>
   {busy&&<div className="admin-image-progress"><p role="status">{phase}{progress!==null&&progress<100?` ${progress} %`:""}</p><progress max={100} value={progress??undefined} aria-label="Progression de l’import"/><button type="button" className="admin-button secondary" onClick={cancel}>Annuler l’import</button></div>}
  </div>
  {!busy&&(value||previous!==null)&&<div className="admin-image-tools">{previous!==null&&<button type="button" onClick={()=>{onChange(previous);setPrevious(null);setError("");setMessage("Remplacement annulé. Pensez à enregistrer votre modification.");}}>Annuler le remplacement</button>}{value&&<button type="button" onClick={()=>replace("")}>Retirer l’image</button>}</div>}
  {message&&<p className="admin-image-notice" role="status">{message}</p>}
  {error&&<div className="admin-error" role="alert"><p>{error}</p>{lastFile&&!busy&&<button type="button" className="admin-button secondary" onClick={()=>upload(lastFile)}>Réessayer l’import</button>}</div>}
  <details className="admin-image-address"><summary>Utiliser une adresse d’image</summary><label>Adresse de l’image<input type="text" value={value} disabled={busy} onChange={e=>replace(e.target.value)} placeholder="https://… ou /images/…"/></label></details>
  {library&&<AdminImageLibrary onClose={()=>setLibrary(false)} onChoose={url=>{replace(url);setLibrary(false);}}/>}
 </div>;
}
