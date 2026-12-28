const THEME_KEY='prepStudio.theme'
function themePreference(){
try{const saved=localStorage.getItem(THEME_KEY);if(saved==='dark'||saved==='light')return saved==='dark'}catch{}
return document.documentElement.classList.contains('dark')
}
function paintTheme(dark){
const root=document.documentElement
root.classList.toggle('dark',dark)
root.style.colorScheme=dark?'dark':'light'
const meta=document.querySelector('meta[name="theme-color"]')
if(meta)meta.setAttribute('content',dark?'#140f12':'#7a003d')
}
function saveTheme(dark){
try{localStorage.setItem(THEME_KEY,dark?'dark':'light')}catch{}
}
function ThemeIcon({dark}){
const h=N.createElement,common={viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':'true',focusable:'false'}
return dark
?h('svg',common,h('circle',{cx:12,cy:12,r:4}),h('path',{d:'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'}))
:h('svg',common,h('path',{d:'M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.5 6.5 0 0 0 11 11Z'}))
}
function ThemeToggle(){
const h=N.createElement
const [dark,setDark]=N.useState(themePreference)
N.useEffect(()=>{paintTheme(dark)},[dark])
N.useEffect(()=>{
const sync=e=>{if(e.key===THEME_KEY){const next=e.newValue==='dark';paintTheme(next);setDark(next)}}
window.addEventListener('storage',sync)
return()=>window.removeEventListener('storage',sync)
},[])
const action=dark?'Switch to light mode':'Switch to dark mode',label=dark?'Light':'Dark'
return h('button',{type:'button',className:'theme-toggle','data-testid':'button-theme-toggle','aria-label':action,title:action,onClick:()=>{const next=!dark;paintTheme(next);saveTheme(next);setDark(next)}},h(ThemeIcon,{dark}),h('span',{className:'theme-toggle-label'},label))
}
