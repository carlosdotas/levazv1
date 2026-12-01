window.LevazRating = function ({store:s,initialRating,onSave,onFallback}) {
        if(!window.React||!window.ReactDOM){return onFallback();}
        const existing=document.getElementById('store-rating-dialog');if(existing)return;
        const dialog=document.createElement('dialog');
        dialog.id='store-rating-dialog';
        dialog.style.cssText='width:min(340px,calc(100% - 32px));border:1px solid #e2e8f0;border-radius:20px;padding:22px;background:white;color:#0f172a;text-align:center;box-shadow:0 20px 60px #0005';
        document.body.appendChild(dialog);
        const root=ReactDOM.createRoot(dialog), e=React.createElement;
        function Rating(){
          const [rating,setRating]=React.useState(initialRating);
          return e(React.Fragment,null,
            e('style',null,'#store-rating-dialog::backdrop{background:#0f172a88}'),
            e('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center'}},e('small',{style:{color:'#059669'}},'React • demonstração'),e('button',{type:'button','aria-label':'Fechar',onClick:()=>dialog.close(),style:{fontSize:24}},'×')),
            e('h2',{style:{fontSize:18,fontWeight:800}},'Avaliar estabelecimento'),
            e('p',{style:{color:'#64748b',margin:'6px 0 16px'}},s.name),
            e('div',{style:{display:'flex',justifyContent:'center'}},[1,2,3,4,5].map(n=>e('button',{key:n,type:'button','aria-label':n+' estrelas','aria-pressed':rating>=n,onClick:()=>setRating(n),style:{fontSize:36,width:48,minHeight:48,color:rating>=n?'#f59e0b':'#94a3b8'}},rating>=n?'★':'☆'))),
            e('p',{style:{margin:'12px 0',color:'#64748b'}},['Toque nas estrelas','Muito ruim','Ruim','Regular','Muito bom','Excelente'][rating]),
            e('button',{type:'button',disabled:!rating,onClick:()=>{onSave(rating);dialog.close();},style:{width:'100%',background:'#075e54',color:'white',borderRadius:10,padding:12,fontWeight:700,opacity:rating?1:.45}},'Salvar avaliação'));
        }
        dialog.addEventListener('close',()=>{root.unmount();dialog.remove();},{once:true});
        root.render(e(Rating));dialog.showModal();
      }
