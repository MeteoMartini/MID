import {useEffect,useState} from 'react';

const read=()=>typeof document!=='undefined'&&(document.documentElement.dataset.theme==='dark'||document.documentElement.classList.contains('dark'));
/** Follows the app theme for map content that cannot be styled with CSS. */
export function useDarkTheme(){
 const [dark,setDark]=useState(read);
 useEffect(()=>{const observer=new MutationObserver(()=>setDark(read()));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});return()=>observer.disconnect()},[]);
 return dark;
}
