"use client";
import { useCallback,useMemo,useSyncExternalStore } from "react";
import { decodeIds } from "./stored-ids";
type Scope="local"|"session";
const CHANGE_EVENT="pickora:stored-ids";
const memory=new Map<string,string>();
const unavailable=new Set<string>();
const identity=(scope:Scope,key:string)=>scope+":"+key;
const getStorage=(scope:Scope)=>scope==="local"?window.localStorage:window.sessionStorage;
function read(scope:Scope,key:string){
 if(typeof window==="undefined")return "[]";
 const id=identity(scope,key);
 if(unavailable.has(id))return memory.get(id)??"[]";
 try{return getStorage(scope).getItem(key)??"[]"}catch{return memory.get(id)??"[]"}
}
function write(scope:Scope,key:string,raw:string){
 const id=identity(scope,key);
 memory.set(id,raw);
 try{getStorage(scope).setItem(key,raw);unavailable.delete(id)}catch{unavailable.add(id)}
 window.dispatchEvent(new CustomEvent(CHANGE_EVENT,{detail:id}));
}
export function useStoredIds(scope:Scope,key:string,max:number){
 const subscribe=useCallback((notify:()=>void)=>{
  function onLocal(e:Event){if((e as CustomEvent<string>).detail===identity(scope,key))notify()}
  function onStorage(e:StorageEvent){if(e.key===key||e.key===null)notify()}
  window.addEventListener(CHANGE_EVENT,onLocal);window.addEventListener("storage",onStorage);
  return ()=>{window.removeEventListener(CHANGE_EVENT,onLocal);window.removeEventListener("storage",onStorage)};
 },[scope,key]);
 const snapshot=useCallback(()=>read(scope,key),[scope,key]);
 const raw=useSyncExternalStore(subscribe,snapshot,()=>"[]");
 const ids=useMemo(()=>decodeIds(raw,max),[raw,max]);
 const setIds=useCallback((update:(previous:string[])=>string[])=>{
  const next=update(decodeIds(read(scope,key),max));write(scope,key,JSON.stringify(decodeIds(JSON.stringify(next),max)));
 },[scope,key,max]);
 return [ids,setIds] as const;
}
export const useSavedProducts=()=>useStoredIds("local","pickora:saved:v1",30);
export const useComparison=()=>useStoredIds("session","pickora:compare:v1",3);
