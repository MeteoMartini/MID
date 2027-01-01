import {useLayoutEffect,useRef,useState} from 'react';
/** Inner width of a chart container, so that SVG text keeps its screen size. */
export function useSignalChartWidth(){const ref=useRef<HTMLDivElement>(null),[width,setWidth]=useState(760);useLayoutEffect(()=>{const node=ref.current;if(!node)return;const update=()=>setWidth(Math.max(120,node.clientWidth-parseFloat(getComputedStyle(node).paddingLeft)-parseFloat(getComputedStyle(node).paddingRight)));update();const observer=new ResizeObserver(update);observer.observe(node);return()=>observer.disconnect()});return[ref,width] as const}
