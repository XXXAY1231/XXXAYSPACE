<script lang="ts">
import Icon from "@components/atoms/display/Icon.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import {onMount} from "svelte";
type Item={title:string;description:string;section:string;href:string;text:string};
let {items}:{items:Item[]}=$props();
let query=$state("");let section=$state("");let loading=$state(false);let matches=$state<Item[]>([]);
let ticket=0;
const sections=[{key:"projects",label:i18n(I18nKey.projects)},{key:"garden",label:i18n(I18nKey.garden)},{key:"life",label:i18n(I18nKey.life)},{key:"media",label:i18n(I18nKey.media)},{key:"love",label:i18n(I18nKey.love)}];
let results=$derived(matches.filter(item=>!section||item.section===section));
async function search(){
 const id=++ticket;
 const q=query.trim().toLowerCase();
 if(!q){matches=[];loading=false;return;}
 loading=true;
 const tokens=q.split(/\s+/);
 const local=items.filter(item=>tokens.every(token=>[item.title,item.description,item.text].join(" ").toLowerCase().includes(token)));
 matches=local;
 if(import.meta.env.PROD){
  try {
   const w=window as Window & {__loadPagefind?:()=>Promise<unknown>};
   if(!w.pagefind && w.__loadPagefind) await w.__loadPagefind();
   if(w.pagefind){
    const found=await w.pagefind.search(q);
    const rows=await Promise.all(found.results.slice(0,50).map(item=>item.data()));
    if(id!==ticket)return;
    const paths=new Set(rows.map(row=>row.url.replace(/\/$/,"")));
    matches=[...local,...items.filter(item=>!local.includes(item)&&paths.has(item.href.replace(/\/$/,"")))];
   }
  }catch(error){console.warn("Pagefind unavailable",error);}
 }
 if(id===ticket) loading=false;
}
onMount(()=>{query=new URLSearchParams(location.search).get("q")??"";if(query)void search();});
</script>
<section class="search-view" data-pagefind-ignore>
  <h1>{i18n(I18nKey.searchPublic)}</h1><p class="intro">{i18n(I18nKey.searchHint)}</p>
  <form class="search-form" onsubmit={(event)=>{event.preventDefault();void search();}}>
   <label class="search-box"><Icon icon="material-symbols:search"/><input type="search" aria-label={i18n(I18nKey.search)} placeholder={i18n(I18nKey.search)} bind:value={query} oninput={(event)=>{query=event.currentTarget.value;void search();}}/></label>
   <select aria-label={i18n(I18nKey.categories)} bind:value={section}><option value="">{i18n(I18nKey.allSections)}</option>{#each sections as option}<option value={option.key}>{option.label}</option>{/each}</select>
  </form>
  <div aria-live="polite">
    {#if query.trim()}{#if loading}<p class="status">{i18n(I18nKey.searching)}</p>{/if}
    {#if !loading&&results.length===0}<p class="status">{i18n(I18nKey.searchNoResults)}</p>{/if}
    <div class="results">{#each results as item (item.href)}<a class="result-card m3-state-layer" href={item.href}><div><span>{sections.find(s=>s.key===item.section)?.label}</span><h2>{item.title}</h2><p>{item.description}</p></div><Icon icon="material-symbols:arrow-forward-rounded"/></a>{/each}</div>
    {/if}
  </div>
</section>
<style>
.search-view{background:var(--card-bg);border-radius:var(--shape-corner-xl);padding:clamp(1.25rem,4vw,2.5rem);color:var(--on-surface);display:grid;gap:1.1rem}
h1{font:var(--m3e-type-headline-large);font-weight:700;margin:0}
.intro,.status{font:var(--m3e-type-body-medium);color:var(--on-surface-variant)}
.search-form{display:flex;gap:.75rem;flex-wrap:wrap}
.search-box{display:flex;align-items:center;gap:.65rem;min-width:12rem;flex:1;background:var(--surface-container-high);border-radius:var(--shape-corner-full);padding:.95rem 1.1rem}
.search-box :global(svg){color:var(--primary);font-size:1.3rem;flex-shrink:0}
input{width:100%;min-width:0;background:transparent;border:0;color:var(--on-surface);font:var(--m3e-type-body-large)}
select{border:1px solid var(--outline-variant);border-radius:var(--shape-corner-full);padding:.8rem 1rem;background:var(--surface-container);color:var(--on-surface);font:var(--m3e-type-label-large)}
.results{display:grid;gap:.75rem;margin-top:.6rem}
.result-card{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem;background:var(--surface-container-low);border-radius:var(--shape-corner-l);border:1px solid var(--outline-variant);color:var(--on-surface);text-decoration:none}
.result-card span{font:var(--m3e-type-label-medium);color:var(--primary)}
.result-card h2{font:var(--m3e-type-title-medium);font-weight:700;margin:.35rem 0}
.result-card p{font:var(--m3e-type-body-medium);color:var(--on-surface-variant)}
.result-card :global(svg){flex-shrink:0;color:var(--primary)}
</style>
