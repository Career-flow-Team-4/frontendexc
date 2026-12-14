import { useState } from 'react';
import {
  ArrowRight, BriefcaseBusiness, Camera, Check, ExternalLink, FileCheck2,
  FileText, LayoutDashboard, LogOut, MapPin, Search, ShieldCheck, Target,
  Upload, UserRound,
} from 'lucide-react';
import RibbonGlow from './RibbonGlow.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Application profile', icon: UserRound },
  { id: 'applications', label: 'Applications', icon: FileCheck2 },
];
const EMPTY_PROFILE = {targetRole:'',location:'',experience:'',employment:'',skills:'',phone:'',portfolio:'',linkedIn:'',workAuthorization:'',sponsorship:'',salaryRange:'',noticePeriod:''};

function Brand(){return <a className="brand workspace-brand" href="#dashboard"><img className="mark-image" src="/careerflow-logo.png" alt=""/><span>careerflow<span className="brand-ai">ai</span></span></a>}

function Avatar({name,src,onChange,size='small'}){
  const initials=(name||'Careerflow').trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  return <label className={`profile-avatar profile-avatar-${size}`} title="Change profile photo">
    <input type="file" accept="image/*" aria-label="Change profile photo" onChange={onChange}/>
    {src?<img src={src} alt={`${name || 'Your'} profile`}/>:<span>{initials}</span>}
    <i><Camera size={size==='large'?12:10}/></i>
  </label>;
}

function CardHeading({eyebrow,title,action}){return <div className="workspace-card-heading"><div><span className="workspace-eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action}</div>}

function Overview({account,resumes,resume,profile,onNavigate,applicationCount,autoPrepare}){
  const [roleFilter,setRoleFilter]=useState(profile.targetRole||'');
  const [locationFilter,setLocationFilter]=useState(profile.location||'');
  const [filtersApplied,setFiltersApplied]=useState(false);
  const completed=[Boolean(resumes.length),Boolean(profile.targetRole),Boolean(profile.location),Boolean(profile.phone),Boolean(profile.workAuthorization)].filter(Boolean).length;
  return <>
    <div className="workspace-welcome"><div><span className="workspace-eyebrow">YOUR CAREER WORKSPACE</span><h1>Welcome, {account.name?.split(' ')[0]||'there'}.</h1><p>A clearer next move starts with a profile grounded in your experience.</p></div><div className="workspace-progress"><span>PROFILE SETUP</span><strong>{completed} <small>/ 4</small></strong><div><i style={{width:`${completed*25}%`}}/></div></div></div>
    <div className="workspace-stats">
      <article><span className="workspace-stat-icon"><FileText size={18}/></span><div><small>RESUME LIBRARY</small><strong>{resumes.length?`${resumes.length} ${resumes.length===1?'resume':'resumes'}`:'Not added yet'}</strong><span>{resume?resume.name:'Add resumes to create separate profiles'}</span></div></article>
      <article><span className="workspace-stat-icon"><Target size={18}/></span><div><small>APPLICATION PROFILE</small><strong>{completed?`${completed*20}% complete`:'Not ready yet'}</strong><span>Details for accurate job applications</span></div></article>
      <article><span className="workspace-stat-icon"><BriefcaseBusiness size={18}/></span><div><small>APPLICATIONS</small><strong>{applicationCount} in progress</strong><span>{autoPrepare?'AI prep preference is on':'Application prep is paused'}</span></div></article>
    </div>
    <div className="workspace-content-grid">
      <section className="workspace-card workspace-next-step">
        <CardHeading eyebrow="YOUR NEXT STEP" title={resume?'Complete your application profile':'Start with your resume'}/>
        <p>{resume?'Add the details employers request so Careerflow can prepare accurate application drafts.':'Add a resume, then complete your application details before setting up job automation.'}</p>
        <div className="workspace-checklist">
          <button onClick={()=>onNavigate(resume?'profile':'profile')} className={resume?'done':''}><span>{resume?<Check size={14}/>:<FileText size={14}/>}</span><div><strong>{resume?'Resume selected':'Add your resume'}</strong><small>{resume?resume.name:'PDF, DOC, or DOCX · up to 10 MB'}</small></div><ArrowRight size={16}/></button>
          <button onClick={()=>onNavigate('profile')} className={profile.targetRole&&profile.phone?'done':''}><span>{profile.targetRole&&profile.phone?<Check size={14}/>:<UserRound size={14}/>}</span><div><strong>Complete application details</strong><small>{profile.targetRole||'Contact details, preferences, and eligibility'}</small></div><ArrowRight size={16}/></button>
          <button onClick={()=>onNavigate('applications')}><span><FileCheck2 size={14}/></span><div><strong>Prepare applications</strong><small>Review each draft before applying</small></div><ArrowRight size={16}/></button>
        </div>
        <button className="workspace-primary" onClick={()=>onNavigate('profile')}>{resume?'Complete application profile':'Set up your profile'} <ArrowRight size={16}/></button>
      </section>
      <section className="workspace-card workspace-source-card">
        <span className="workspace-source-mark"><ShieldCheck size={19}/></span><span className="workspace-eyebrow">APPLICATION AUTOMATION</span><h2>Get each application ready for your review.</h2><p>Careerflow can organize your details, select a suitable resume, and prepare application drafts for you to check before submitting.</p>
        <button className="workspace-text-action" onClick={()=>onNavigate('applications')}>Manage application prep <ArrowRight size={15}/></button>
      </section>
    </div>
    <section className="workspace-card recommendations-card">
      <CardHeading eyebrow="JOB MATCHING" title="Find roles that fit your profile" action={<span className="source-status"><ShieldCheck size={13}/> Source details required</span>}/>
      <p className="recommendations-intro">Filter by the role and location you want. Careerflow will compare supported listings with your reviewed skills, experience, seniority, and work preferences.</p>
      <form className="recommendation-filters" onSubmit={event=>{event.preventDefault();setFiltersApplied(true)}}>
        <label><span>Role</span><div><BriefcaseBusiness size={15}/><input value={roleFilter} onChange={event=>setRoleFilter(event.target.value)} placeholder="e.g. Product designer" aria-label="Filter by role"/></div></label>
        <label><span>Location</span><div><MapPin size={15}/><input value={locationFilter} onChange={event=>setLocationFilter(event.target.value)} placeholder="City, region, or remote" aria-label="Filter by location"/></div></label>
        <button className="workspace-primary" type="submit"><Search size={15}/> Apply filters</button>
      </form>
      {filtersApplied&&<div className="applied-filter-note"><Check size={14}/><span>Filters applied{roleFilter?` for ${roleFilter}`:''}{locationFilter?` near ${locationFilter}`:''}.</span></div>}
      <div className="empty-jobs recommendations-empty"><span><BriefcaseBusiness size={19}/></span><h2>Job listings will appear here when a source is connected</h2><p>Your role and location filters are ready. This preview does not include a job-source integration, so it won’t invent listings or match scores. When connected, each result should show its source, apply link, retrieval date, and match reasons.</p><div className="match-factor-list"><span><Check size={13}/> Skills and qualifications</span><span><Check size={13}/> Experience and seniority</span><span><Check size={13}/> Location and work mode</span></div></div>
    </section>
    <div className="workspace-trust-note"><Check size={16}/><p>Careerflow does not claim to cover every job site. Results should come from supported sources and remain traceable to their evidence.</p></div>
  </>;
}

function ProfilePage({account,avatar,onAvatarChange,resumes,resume,onResumeChange,onSelectResume,profile,onProfileChange,saved,setSaved,error}){
  function update(field,value){onProfileChange(current=>({...current,[field]:value}));setSaved(false)}
  return <div className="workspace-page-content">
    <div className="workspace-page-title"><span className="workspace-eyebrow">APPLICATION PROFILE</span><h1>Give every application the right details.</h1><p>Set the contact information, work preferences, and eligibility details that Careerflow can use to prepare job applications.</p></div>
    <div className="workspace-content-grid profile-page-grid">
      <section className="workspace-card profile-card">
        <CardHeading eyebrow="CONTACT + JOB PREFERENCES" title="Application information"/>
        <div className="profile-photo-row"><Avatar name={account.name} src={avatar} onChange={onAvatarChange} size="large"/><div><strong>Profile photo</strong><span>Choose a JPG, PNG, or WEBP image up to 2 MB.</span></div></div>
        {resume&&<div className="resume-review-notice"><FileCheck2 size={16}/><p><strong>{resume.name} is ready for review.</strong> Resume extraction is not connected in this preview. Check and complete the fields below before saving; your existing details are not overwritten automatically.</p></div>}
        <div className="profile-form-grid">
          <label>Full name<input value={account.name||''} readOnly aria-label="Full name"/></label>
          <label>Email address<input value={account.email||''} readOnly aria-label="Email address"/></label>
          <label>Phone number<input value={profile.phone} onChange={e=>update('phone',e.target.value)} placeholder="Your contact number" autoComplete="tel"/></label>
          <label>Target role<input value={profile.targetRole} onChange={e=>update('targetRole',e.target.value)} placeholder="e.g. Product designer"/></label>
          <label>Preferred location<input value={profile.location} onChange={e=>update('location',e.target.value)} placeholder="City, region, or remote"/></label>
          <label>Experience level<select value={profile.experience} onChange={e=>update('experience',e.target.value)}><option value="">Select experience</option><option>Entry level</option><option>1–3 years</option><option>3–5 years</option><option>5–10 years</option><option>10+ years</option></select></label>
          <label>Employment type<select value={profile.employment} onChange={e=>update('employment',e.target.value)}><option value="">Select type</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
          <label>Work authorization<select value={profile.workAuthorization} onChange={e=>update('workAuthorization',e.target.value)}><option value="">Choose an option</option><option>Authorized to work in my location</option><option>Need employer sponsorship</option><option>Prefer to discuss</option></select></label>
          <label>Need sponsorship?<select value={profile.sponsorship} onChange={e=>update('sponsorship',e.target.value)}><option value="">Choose an option</option><option>No</option><option>Yes</option><option>Prefer not to say</option></select></label>
          <label>Salary range<input value={profile.salaryRange} onChange={e=>update('salaryRange',e.target.value)} placeholder="Optional, e.g. 8–10 LPA"/></label>
          <label>Notice period<input value={profile.noticePeriod} onChange={e=>update('noticePeriod',e.target.value)} placeholder="Optional, e.g. 30 days"/></label>
          <label>LinkedIn profile<input value={profile.linkedIn} onChange={e=>update('linkedIn',e.target.value)} placeholder="https://linkedin.com/in/…"/></label>
          <label>Portfolio or website<input value={profile.portfolio} onChange={e=>update('portfolio',e.target.value)} placeholder="https://…"/></label>
          <label className="profile-form-wide">Skills and focus areas<textarea value={profile.skills} onChange={e=>update('skills',e.target.value)} placeholder="Add skills separated by commas" rows="3"/></label>
        </div>
        {error&&<p className="workspace-error" role="alert">{error}</p>}
        <div className="profile-save-row"><span>{saved?<><Check size={14}/> Changes saved in this session</>:'Personal details stay in this browser preview.'}</span><button className="workspace-primary" onClick={()=>setSaved(true)}>Save application profile</button></div>
      </section>
      <section className="workspace-card resume-card"><CardHeading eyebrow="RESUME LIBRARY" title="Separate profile for each resume"/><p className="resume-library-intro">Add multiple resumes, then select the profile that best fits each job search.</p><div className="resume-library-list">{resumes.map(item=><button key={item.id} className={`resume-library-item ${resume?.id===item.id?'selected':''}`} onClick={()=>onSelectResume(item.id)}><span className="resume-library-icon"><FileText size={17}/></span><span className="resume-library-copy"><strong>{item.name}</strong><small>{item.profile?.targetRole||'Profile details need review'}</small></span>{resume?.id===item.id?<Check size={16}/>:<ArrowRight size={15}/>}</button>)}</div><div className="resume-drop resume-drop-compact"><span><Upload size={19}/></span><strong>Add another resume</strong><p>Each file gets its own profile entry. Review extracted details before matching.</p><label className="workspace-upload-button"><input type="file" accept=".pdf,.doc,.docx" onChange={onResumeChange}/> <Upload size={15}/>Add PDF or DOCX</label></div>{resume&&<div className="resume-meta"><span>SELECTED RESUME</span><strong>{resume.name}</strong><span>PROFILE STATUS</span><strong>Review details before matching</strong></div>}<div className="privacy-caption"><ShieldCheck size={15}/><p>In this preview, resume files stay in this browser session; text extraction and AI indexing need the backend.</p></div></section>
    </div>
  </div>;
}

function ApplicationsPage({autoPrepare,onAutoPrepareChange,applications}){
  const stages=['Matched job','Resume selected','Application draft prepared','Your review','Submitted'];
  return <div className="workspace-page-content">
    <div className="workspace-page-title"><span className="workspace-eyebrow">APPLICATION AUTOMATION</span><h1>From good match to ready-to-review.</h1><p>Let Careerflow prepare matched applications and keep every application’s status in one place.</p></div>
    <div className="workspace-content-grid applications-layout">
      <section className="workspace-card auto-apply-card"><CardHeading eyebrow="AI APPLICATION PREPARATION" title="Your automation preferences"/><p>When matching jobs are connected, Careerflow can select the best resume, prepare a tailored application draft, and organize the required details.</p><label className="automation-toggle"><span><strong>Automatically prepare matching applications</strong><small>Build a draft and fill known profile details for your review.</small></span><input type="checkbox" checked={autoPrepare} onChange={e=>onAutoPrepareChange(e.target.checked)}/><i/></label><div className="automation-stages">{stages.map((stage,index)=><div key={stage}><span>{String(index+1).padStart(2,'0')}</span><strong>{stage}</strong>{index<stages.length-1&&<i/>}</div>)}</div><div className="human-review-note"><ShieldCheck size={16}/><p>Careerflow will stop before final submission. Review each application and approve it yourself so you can confirm every answer is accurate.</p></div></section>
      <section className="workspace-card application-prep-card"><span className="workspace-stat-icon"><FileCheck2 size={18}/></span><span className="workspace-eyebrow">APPLICATION PROFILE</span><h2>Reusable details, one reviewed draft at a time.</h2><ul><li><Check size={14}/> Contact and work preference details</li><li><Check size={14}/> Resume chosen for each role</li><li><Check size={14}/> Role-specific answers and cover letter draft</li><li><Check size={14}/> Final review before applying</li></ul></section>
    </div>
    <section className="workspace-card application-tracker"><CardHeading eyebrow="APPLICATION TRACKER" title="Your applications" action={<span className="application-count">{applications.length} total</span>}/>{applications.length?<div className="application-table"><div className="application-table-head"><span>ROLE</span><span>COMPANY</span><span>STATUS</span><span>UPDATED</span></div>{applications.map(item=><div className="application-table-row" key={item.id}><strong>{item.title}</strong><span>{item.company}</span><span className="application-status">{item.status}</span><time>{item.updatedAt}</time></div>)}</div>:<div className="applications-empty"><span><FileCheck2 size={20}/></span><strong>No applications yet</strong><p>Once job sources are connected, matched roles and reviewed application drafts will appear here. Nothing will be submitted automatically.</p></div>}</section>
  </div>;
}

export default function CareerWorkspace({account,onLogout}){
  const [active,setActive]=useState('overview'),[resume,setResume]=useState(null),[resumes,setResumes]=useState([]),[avatar,setAvatar]=useState(account.picture||''),[error,setError]=useState(''),[saved,setSaved]=useState(false),[autoPrepare,setAutoPrepare]=useState(false),[applications]=useState([]);
  const [profile,setProfile]=useState({...EMPTY_PROFILE});
  function handleResume(event){const file=event.target.files?.[0];if(!file)return;if(!/\.(pdf|doc|docx)$/i.test(file.name)){setError('Choose a PDF, DOC, or DOCX resume.');event.target.value='';return;}if(file.size>10*1024*1024){setError('Your resume must be smaller than 10 MB.');event.target.value='';return;}const item={id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,name:file.name,size:file.size,profile:{...EMPTY_PROFILE}};setError('');setResumes(current=>[...current,item]);setResume(item);setProfile({...EMPTY_PROFILE});setActive('profile')}
  function selectResume(id){const item=resumes.find(candidate=>candidate.id===id);if(!item)return;setResume(item);setProfile({...item.profile});setSaved(false)}
  function updateProfile(update){const next=typeof update==='function'?update(profile):update;setProfile(next);if(resume){const updated={...resume,profile:next};setResume(updated);setResumes(current=>current.map(item=>item.id===resume.id?updated:item))}setSaved(false)}
  function handleAvatar(event){const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){setError('Choose an image file for your profile photo.');return;}if(file.size>2*1024*1024){setError('Your profile photo must be smaller than 2 MB.');return;}setError('');const reader=new FileReader();reader.onload=()=>setAvatar(String(reader.result));reader.readAsDataURL(file)}
  const names={overview:'Overview',profile:'Application profile',applications:'Applications'};
  return <main className="workspace-site"><RibbonGlow/><aside className="workspace-sidebar"><Brand/><span className="workspace-nav-label">WORKSPACE</span><nav aria-label="Career workspace">{NAV_ITEMS.map(({id,label,icon:Icon})=><button key={id} className={active===id?'selected':''} onClick={()=>setActive(id)}><Icon size={17}/><span>{label}</span></button>)}</nav><div className="workspace-sidebar-bottom"><ShieldCheck size={15}/><span>Your data stays in control.</span></div></aside><div className="workspace-main"><header className="workspace-topbar"><div className="workspace-mobile-brand"><Brand/></div><div className="workspace-breadcrumb">Workspace <span>/</span> {names[active]}</div><div className="workspace-account"><span className="workspace-account-name">{account.name||account.email}</span><Avatar name={account.name||account.email} src={avatar} onChange={handleAvatar}/><button className="workspace-logout" onClick={onLogout} aria-label="Log out"><LogOut size={16}/></button></div></header><section className="workspace-page" id="dashboard">{error&&<p className="upload-error" role="alert">{error}</p>}{active==='overview'&&<Overview account={account} resumes={resumes} resume={resume} profile={profile} onNavigate={setActive} applicationCount={applications.length} autoPrepare={autoPrepare}/ >}{active==='profile'&&<ProfilePage account={account} avatar={avatar} onAvatarChange={handleAvatar} resumes={resumes} resume={resume} onResumeChange={handleResume} onSelectResume={selectResume} profile={profile} onProfileChange={updateProfile} saved={saved} setSaved={setSaved} error=""/>}{active==='applications'&&<ApplicationsPage autoPrepare={autoPrepare} onAutoPrepareChange={setAutoPrepare} applications={applications}/ >}<footer className="workspace-footer"><Brand/><span>Make your next move with clarity.</span><a href="#dashboard" onClick={e=>{e.preventDefault();setActive('profile')}}>Privacy and profile <ExternalLink size={12}/></a></footer></section></div></main>;
}
