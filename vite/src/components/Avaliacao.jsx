import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
export function Avaliacao({store,initialRating,onSave,onClose}){
 const [rating,setRating]=useState(initialRating);
 return <><style>{'#store-rating-dialog::backdrop{background:#0f172a88}'}</style><div style={{display:'flex',justifyContent:'space-between'}}><small style={{color:'#059669'}}>React + Vite</small><button aria-label="Fechar" onClick={onClose}>×</button></div><h2 style={{fontSize:18,fontWeight:800}}>Avaliar estabelecimento</h2><p>{store.name}</p><div style={{display:'flex',justifyContent:'center'}}>{[1,2,3,4,5].map(n=><button key={n} aria-label={n+' estrelas'} aria-pressed={rating>=n} onClick={()=>setRating(n)} style={{fontSize:36,width:48,minHeight:48,color:rating>=n?'#f59e0b':'#94a3b8'}}>{rating>=n?'★':'☆'}</button>)}</div><p style={{margin:'12px 0'}}>{['Toque nas estrelas','Muito ruim','Ruim','Regular','Muito bom','Excelente'][rating]}</p><button disabled={!rating} onClick={()=>{onSave(rating);onClose()}} style={{width:'100%',background:'#075e54',color:'white',borderRadius:10,padding:12,opacity:rating?1:.45}}>Salvar avaliação</button></>;
}
export function openRating(props){
 if(document.getElementById('store-rating-dialog'))return;
 const dialog=document.createElement('dialog');dialog.id='store-rating-dialog';dialog.style.cssText='width:min(340px,calc(100% - 32px));border:1px solid #e2e8f0;border-radius:20px;padding:22px;background:white;color:#0f172a;text-align:center';document.body.appendChild(dialog);
 const root=createRoot(dialog);dialog.addEventListener('close',()=>{root.unmount();dialog.remove()},{once:true});root.render(<Avaliacao {...props} onClose={()=>dialog.close()}/>);dialog.showModal();
}
