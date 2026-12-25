import type {ReactNode} from 'react';
import s from './ProfileTable.module.css';

export type ProfileRow={id:string;label:ReactNode;/** One value per column, or one node that spans all columns. */cells:readonly ReactNode[]|{span:ReactNode}};
const isList=(cells:ProfileRow['cells']):cells is readonly ReactNode[]=>Array.isArray(cells);

/** Two-line value: figure first, qualifier below. */
export function ProfileCell({value,detail}:{value:ReactNode;detail?:ReactNode}){return <><strong>{value}</strong>{detail?<small>{detail}</small>:null}</>}

/** Values over time as a real table: row and column headers stay visible and are announced. */
export function ProfileTable({title,range,columns,rows}:{title:string;range?:ReactNode;columns:readonly {key:string;label:ReactNode}[];rows:readonly ProfileRow[]}){
 return <figure className={s.frame}><figcaption>{title}{range?<small>{range}</small>:null}</figcaption><div className={s.scroll} role="region" aria-label={title} tabIndex={0}><table className={s.table} aria-label={title}>
  <thead><tr><th scope="col">Zeit</th>{columns.map(column=><th scope="col" key={column.key}>{column.label}</th>)}</tr></thead>
  <tbody>{rows.map(row=><tr key={row.id}><th scope="row">{row.label}</th>{isList(row.cells)?row.cells.map((cell,index)=><td key={columns[index]?.key??index}>{cell}</td>):<td colSpan={columns.length}>{row.cells.span}</td>}</tr>)}</tbody>
 </table></div></figure>;
}
