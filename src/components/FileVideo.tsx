"use client";

import {useCallback, useRef, useState, type RefObject} from "react";
import {flushSync} from "react-dom";
import {englishSubtitlesForVideo, siteVideoSource} from "@/content/video-subtitles";
import {useLanguage} from "./UiText";
import styles from "./FileVideo.module.css";

/** Shared native player for the homepage and gallery. Mount only after a user click. */
export default function FileVideo({url,title,poster,className,videoRef}:{
  url:string;title:string;poster?:string;className?:string;videoRef?:RefObject<HTMLVideoElement|null>;
}) {
  const english=useLanguage()==="en",subtitles=englishSubtitlesForVideo(url);
  const ownRef=useRef<HTMLVideoElement>(null),player=videoRef??ownRef;
  const [failed,setFailed]=useState(false),[direct,setDirect]=useState(false),[attempt,setAttempt]=useState(0);
  const local=siteVideoSource(url),src=direct?url:local;
  // WebKit may ignore the default attribute in favour of caption preferences.
  // Apply the page language once per track mount; later visitor choices stay intact.
  const setTrack=useCallback((track:HTMLTrackElement|null)=>{
    if(track)track.track.mode=english?"showing":"disabled";
  },[english]);
  const retry=()=>{
    // Keep play() in the tap handler so iOS does not treat it as unsolicited autoplay.
    flushSync(()=>{setFailed(false);setDirect(false);setAttempt(value=>value+1);});
    void player.current?.play().catch(()=>{});
  };
  if(failed)return <div className={styles.error} role="alert">
    <p>{english?"The video could not be loaded. Please try again.":"La vidéo n’a pas pu être chargée. Relancez la lecture."}</p>
    <div className={styles.actions}><button type="button" onClick={retry}>{english?"Try again":"Relancer la vidéo"}</button>
      <a href={local} target="_blank" rel="noopener noreferrer">{english?"Open the video in a new tab":"Ouvrir la vidéo dans un nouvel onglet"}</a></div>
  </div>;
  return <video key={`${src}-${attempt}`} ref={player} className={className}
    crossOrigin={subtitles?"anonymous":undefined} src={src} poster={poster}
    controls playsInline preload="metadata" aria-label={title}
    onError={event=>{
      // A failed subtitle track must never remove a playable film.
      if(event.target!==event.currentTarget||!event.currentTarget.error)return;
      if(!direct&&local!==url){setDirect(true);return;}
      setFailed(true);
    }}>
    {subtitles&&<track ref={setTrack} kind="subtitles" src={subtitles} srcLang="en" label="English" default={english}/>}
  </video>;
}
