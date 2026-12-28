const fs=require('fs'),assert=require('node:assert/strict')
const s=fs.readFileSync('dist/index.html','utf8')
const slice=(from,to)=>{const a=s.indexOf(from),b=s.indexOf(to,a);assert(a>=0&&b>a,'missing slice anchor: '+from+' … '+to);return s.slice(a,b)}

// The saved theme is applied before first paint, without blocking rendering on errors.
assert(s.includes('<meta name="theme-color" content="#7a003d" />'),'light theme colour missing')
assert(s.includes("localStorage.getItem('prepStudio.theme') === 'dark'"),'pre-paint theme script missing')
assert(s.includes("document.documentElement.classList.add('dark')"),'pre-paint dark class missing')
assert(s.includes("setAttribute('content', '#140f12')"),'dark theme colour update missing')

// Brand tokens and contrast overrides exist for dark mode.
assert(s.includes('--background:330 14% 7%'),'dark background token missing')
assert(s.includes('--casper:173 58% 62%'),'dark Casper token missing')
assert(s.includes('--maroon-soft:332 38% 17%'),'dark maroon-soft token missing')
assert(s.includes('.dark .bg-casper{color:hsl(178 55% 10%)}'),'dark Casper button text override missing')
assert(s.includes('.theme-toggle{'),'theme toggle styles missing')
assert(s.includes('html.dark{color-scheme:dark}'),'dark color-scheme missing')

// Persistence and DOM painting work without touching other saved data.
const code=slice('const THEME_KEY=','function ThemeIcon(')
const store={},classes=new Set(),meta={attrs:{},setAttribute(k,v){this.attrs[k]=v}}
const root={classList:{toggle(c,on){on?classes.add(c):classes.delete(c)},contains(c){return classes.has(c)}},style:{}}
const doc={documentElement:root,querySelector:q=>q==='meta[name="theme-color"]'?meta:null}
const local={getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v)}}
const api=Function('document','localStorage',code+';return {THEME_KEY,themePreference,paintTheme,saveTheme}')(doc,local)
assert.equal(api.THEME_KEY,'prepStudio.theme')
assert.equal(api.themePreference(),false,'light is the default')
api.paintTheme(true)
assert(classes.has('dark'));assert.equal(root.style.colorScheme,'dark');assert.equal(meta.attrs.content,'#140f12')
api.saveTheme(true)
assert.equal(store['prepStudio.theme'],'dark')
assert.equal(api.themePreference(),true)
api.saveTheme(false)
assert.equal(store['prepStudio.theme'],'light')
api.paintTheme(false)
assert(!classes.has('dark'));assert.equal(root.style.colorScheme,'light');assert.equal(meta.attrs.content,'#7a003d')
classes.clear();root.classList.toggle('dark',true)
const fallback=Function('document','localStorage',code+';return themePreference')(doc,{getItem:()=>null,setItem(){}})
assert.equal(fallback(),true,'pre-painted class is respected when storage is unavailable')

// The toggle is wired in the header before the brand.
assert(s.includes("className:'theme-toggle'"),'theme toggle class missing')
assert(s.includes("'data-testid':'button-theme-toggle'"),'theme toggle test id missing')
assert(s.includes("'aria-label':action,title:action"),'theme toggle accessible label missing')
const nav=slice('function Xw(){','window.location.hash||')
const toggleAt=nav.indexOf('d.jsx(ThemeToggle,{})'),brandAt=nav.indexOf('children:"Prep Studio"')
assert(toggleAt>=0&&brandAt>toggleAt,'theme toggle must render in the top-left before Prep Studio')

// Existing saved-data keys are unchanged.
assert(s.includes("const key='prepStudio.v1.'+url.split('/').pop()"),'practice storage key changed')
assert(s.includes("'studioModel'"),'model preference key changed')

console.log('Verified top-left dark mode toggle, pre-paint theme, persisted preference, contrast tokens and existing storage keys.')
