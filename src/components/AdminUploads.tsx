"use client";
import {createContext,useCallback,useContext,useMemo,useRef,useState,type ReactNode} from "react";

const Uploads=createContext<{pending:number;isBusy:()=>boolean;begin:()=>()=>void}>({pending:0,isBusy:()=>false,begin:()=>()=>{}});
export function AdminUploads({children}:{children:ReactNode}){
 const [pending,setPending]=useState(0);
 const active=useRef(0);
 const begin=useCallback(()=>{
  active.current++;setPending(active.current);let finished=false;
  return ()=>{if(!finished){finished=true;active.current=Math.max(0,active.current-1);setPending(active.current);}};
 },[]);
 const isBusy=useCallback(()=>active.current>0,[]);
 return <Uploads.Provider value={useMemo(()=>({pending,begin,isBusy}),[pending,begin,isBusy])}>{children}</Uploads.Provider>;
}
export const useAdminUploads=()=>useContext(Uploads);
