import {currentUser} from "@/lib/auth";
import {may} from "@/lib/admin-security";
import {entries} from "@/lib/admin-store";
import {editableDocuments,sectionNames} from "@/lib/cms";
import {collectAdminImages,type UploadedImage} from "@/content/admin-images";
export const runtime="nodejs";
const response=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function GET(){
 const user=await currentUser();if(!user)return response({message:"Veuillez vous reconnecter."},401);
 if(!may(user.role,"media"))return response({message:"Accès refusé."},403);
 try{
  const sections=["media","projects","pages","products","blog"].filter(section=>may(user.role,section));
  const [uploads,groups]=await Promise.all([entries<UploadedImage>("uploads"),Promise.all(sections.map(section=>editableDocuments(section)))]);
  return response({images:collectAdminImages(groups.map((documents,i)=>({source:sectionNames[sections[i]],documents})),uploads.map(row=>row.value))});
 }catch{return response({message:"La bibliothèque est momentanément indisponible. Vous pouvez toujours importer une photo."},503);}
}
