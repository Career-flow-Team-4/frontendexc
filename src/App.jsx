import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import RibbonGlow from './RibbonGlow.jsx';
import CareerWorkspace from './CareerWorkspace.jsx';

function Mark(){return <img className="mark-image" src="/careerflow-logo.png" alt=""/>}

async function readApiResponse(response){
  let payload;
  try{payload=await response.json()}catch{throw new Error('The account server returned an invalid response. Restart the auth API and try again.')}
  if(!response.ok)throw new Error(payload.error||`Request failed (${response.status}).`);
  return payload;
}

function Loader(){
  const logo=useRef(null),glint=useRef(null);
  useEffect(()=>{const pulse=gsap.to(logo.current,{scale:1.08,duration:.8,yoyo:true,repeat:-1,ease:'sine.inOut',filter:'drop-shadow(0 0 24px #0cadb4)'});const shine=gsap.fromTo(glint.current,{x:-90,opacity:0},{x:90,opacity:.9,duration:1.15,repeat:-1,repeatDelay:.55,ease:'power2.inOut'});return()=>{pulse.kill();shine.kill()}},[]);
  return <div className="loader"><div className="loader-orb"><img ref={logo} className="loader-logo" src="/careerflow-logo.png" alt="Careerflow AI"/><span ref={glint} className="logo-glint"/></div><div className="loader-name">careerflow<span>ai</span></div><div className="loader-line"><i/></div></div>
}

function AuthPage({onBack,onAuth}){
  const [mode,setMode]=useState('signup'),[showPassword,setShowPassword]=useState(false),[message,setMessage]=useState('');
  const googleButton=useRef(null);
  const googleClientId=import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const signup=mode==='signup';
  useEffect(()=>{
    if(!googleClientId||!googleButton.current)return;
    let script=document.querySelector('script[data-google-identity]');
    const render=()=>{
      if(!window.google?.accounts?.id||!googleButton.current)return;
      window.google.accounts.id.initialize({client_id:googleClientId,callback:async({credential})=>{
        setMessage('');
        try{const response=await fetch('/api/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({credential})});const payload=await readApiResponse(response);onAuth(payload.user);}
        catch(error){setMessage(error.message||'Could not reach the sign-in service.');}
      }});
      window.google.accounts.id.renderButton(googleButton.current,{theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:Math.min(360,googleButton.current.clientWidth||320)});
    };
    if(window.google?.accounts?.id){render();return;}
    if(!script){script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true;script.dataset.googleIdentity='true';script.onload=render;document.head.appendChild(script);}else script.addEventListener('load',render,{once:true});
    return()=>{if(googleButton.current)googleButton.current.innerHTML='';};
  },[googleClientId,onAuth]);
  async function submit(e){e.preventDefault();setMessage('');const data=new FormData(e.currentTarget);const password=String(data.get('password')||'');if(password.length<8){setMessage('Use at least 8 characters for your password.');return;}if(signup&&password!==data.get('confirmPassword')){setMessage('Your passwords do not match.');return;}try{const response=await fetch(signup?'/api/auth/signup':'/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({name:data.get('name'),email:data.get('email'),password})});const payload=await readApiResponse(response);onAuth(payload.user);}catch(error){setMessage(error.message||'Could not reach the authentication service.');}}
  return <main className="site auth-site"><RibbonGlow/><header className="nav auth-nav"><button className="brand brand-button" onClick={onBack}><Mark/><span>careerflow<span className="brand-ai">ai</span></span></button></header><section className="auth-layout"><div className="auth-card"><div className="auth-kicker"><ShieldCheck size={15}/> SECURE CAREER SPACE</div><h1>{signup?'Create your account':'Welcome back'}</h1><p className="auth-intro">{signup?'Build a clearer path to your next career move.':'Sign in to continue your career journey.'}</p><div className="social-auth"><div className="google-button-wrap">{googleClientId?<div ref={googleButton}/>:<p className="google-config-note">Google sign-in needs a Google OAuth web client ID in <code>VITE_GOOGLE_CLIENT_ID</code>.</p>}</div><button type="button" onClick={()=>setMessage('GitHub sign-in will be available after OAuth is connected.')}><svg className="github-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.1.67-3.75-1.32-3.75-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.14 2.08 3.13 2.47.1-.72.39-1.22.7-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.15 3.05-1.15.61 1.55.23 2.7.11 2.98.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.03.75 2.08V22c0 .3.2.65.76.54A11.1 11.1 0 0 0 12 .9Z"/></svg> Continue with GitHub</button></div><div className="divider"><span>or continue with email</span></div><form onSubmit={submit}>
    {signup&&<label>Full name<input name="name" type="text" placeholder="Your name" autoComplete="name" required/></label>}
    <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></label>
    <label>Password<span className="password-wrap"><input name="password" type={showPassword?'text':'password'} placeholder="At least 8 characters" autoComplete={signup?'new-password':'current-password'} minLength="8" required/><button className="show-password" type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span></label>
    {signup&&<label>Confirm password<input name="confirmPassword" type={showPassword?'text':'password'} placeholder="Repeat your password" autoComplete="new-password" required/></label>}
    {!signup&&<button className="forgot" type="button" onClick={()=>setMessage('Password reset will be available after the backend is connected.')}>Forgot password?</button>}
    <button className="primary auth-submit" type="submit">{signup?'Create account':'Sign in'} <ArrowRight size={17}/></button>
  </form>{message&&<p className="auth-message" role="status">{message}</p>}<p className="mode-switch">{signup?'Already have an account?':'New to Careerflow?'} <button onClick={()=>{setMode(signup?'login':'signup');setMessage('')}}>{signup?'Sign in':'Create an account'}</button></p><p className="security-note"><ShieldCheck size={14}/> Your resume and profile should stay private and secure.</p></div><p className="auth-footnote">Careerflow AI · Your next move, with clarity</p></section></main>
}

export default function App(){
  const [loading,setLoading]=useState(true),[page,setPage]=useState('home'),[user,setUser]=useState(null);
  const title=useRef(null);
  useEffect(()=>{const timer=setTimeout(()=>gsap.to('.loader',{autoAlpha:0,duration:.55,onComplete:()=>setLoading(false)}),3000);return()=>clearTimeout(timer)},[]);
  useEffect(()=>{fetch('/api/auth/me',{credentials:'include'}).then(async response=>{if(!response.ok)return;const payload=await response.json();setUser(payload.user);setPage('dashboard')}).catch(()=>{})},[]);
  useEffect(()=>{if(loading||page!=='home')return;const phrases=['CAREERFLOW AI','FIND YOUR NEXT ROLE','BUILD YOUR NEXT MOVE'];const tl=gsap.timeline({repeat:-1,repeatDelay:.45});phrases.forEach(text=>tl.to({n:0},{n:text.length,duration:.8,ease:'none',onUpdate:function(){if(title.current)title.current.textContent=text.slice(0,Math.floor(this.targets()[0].n))}}).to({}, {duration:1}).to({n:text.length},{n:0,duration:.42,ease:'none',onUpdate:function(){if(title.current)title.current.textContent=text.slice(0,Math.ceil(this.targets()[0].n))}}));return()=>tl.kill()},[loading,page]);
  if(page==='auth')return <AuthPage onBack={()=>setPage('home')} onAuth={(account)=>{setUser(account);setPage('dashboard')}}/>;
  if(page==='dashboard')return <CareerWorkspace account={user||{name:'there'}} onLogout={async()=>{await fetch('/api/auth/logout',{method:'POST',credentials:'include'}).catch(()=>{});setUser(null);setPage('home')}}/>;
  return <>{loading&&<Loader/>}<main className={loading?'site hidden':'site'}><RibbonGlow/><header className="nav"><a className="brand" href="#top"><Mark/><span>careerflow<span className="brand-ai">ai</span></span></a><button className="signup nav-cta" onClick={()=>setPage('auth')}>Get started <ArrowRight size={16}/></button></header><section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> YOUR NEXT CHAPTER STARTS HERE</div><h1><span ref={title}>CAREERFLOW AI</span><b className="cursor">|</b></h1><p>Find supported job openings and review how each role fits your experience and goals.</p><p className="hero-detail">Set up your application details once. Careerflow can match your resume profiles to sourced roles, prepare application drafts, and show each match reason for your review.</p><button className="primary" onClick={()=>setPage('auth')}>Get started <ArrowRight size={17}/></button></div></section><section className="home-details"><div className="details-heading"><span className="section-tag">CAREER INTELLIGENCE, MADE PERSONAL</span><h2>Make your next move <em>with clarity.</em></h2><p>Bring your experience and opportunities together. See where you fit, what to strengthen, and which steps to take next.</p></div><div className="feature-row"><article><small>01 / MATCH</small><h3>Understand your fit</h3><p>See explainable role rankings based on profile fit, skills, preferences, and available freshness information.</p></article><article><small>02 / EVIDENCE</small><h3>Know where jobs come from</h3><p>Keep job source URLs and retrieval times visible. Verification and posted-date details appear when the source provides them.</p></article><article><small>03 / GROW</small><h3>Build a focused skill plan</h3><p>Use your saved application profile to prepare tailored drafts and keep applications organized for review.</p></article></div><div className="workflow"><div><span>YOUR PROFILE</span><strong>Resume · skills · application details</strong></div><b>→</b><div><span>CAREERFLOW AI</span><strong>Search · rank · prepare</strong></div><b>→</b><div><span>YOUR NEXT STEP</span><strong>Reviewed applications and next steps</strong></div></div><div className="closing-cta"><div><span className="section-tag">START WITH YOUR NEXT MOVE</span><h2>Find roles. Apply with confidence.</h2></div><button className="primary" onClick={()=>setPage('auth')}>Get started <ArrowRight size={17}/></button></div></section></main></>;
}
