import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, BookOpen, CalendarCheck, ChevronRight, Clock3,
  Eye, HeartHandshake, Languages, LayoutDashboard, LockKeyhole,
  LogOut, MapPin, Menu, Moon, Phone, Plus, Search, Settings as SettingsIcon, Shield, ShieldAlert,
  Sun, Trash2, User, Users, X
} from 'lucide-react'
import './App.css'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
const privateKeys = ['safeher-profile','safeher-contacts','safeher-checkins','safeher-reports','safeher-alerts','safeher-avatar','safeher-notifications']
const migratePrivateData = () => {
  privateKeys.forEach(key => {
    let legacyValue = null
    try {
      legacyValue = localStorage.getItem(key)
      if (legacyValue !== null && sessionStorage.getItem(key) === null) {
        try { sessionStorage.setItem(key, legacyValue) } catch { /* Do not keep sensitive legacy data if temporary storage is blocked. */ }
      }
    } catch { /* Browser storage can be disabled by privacy settings. */ }
    finally { try { localStorage.removeItem(key) } catch { /* The browser may deny storage access. */ } }
  })
  try { localStorage.removeItem('safeher-location-enabled') } catch { /* Location preferences do not survive a page session. */ }
}
migratePrivateData()
const readPrivate = (key, fallback) => {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const readPrivateArray = (key, fallback = []) => {
  const value = readPrivate(key, fallback)
  return Array.isArray(value) ? value : fallback
}
const timestamp = () => new Date().getTime()
const writePrivate = (key, value) => {
  try { sessionStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
const hasDemoSession = () => {
  try { return sessionStorage.getItem('safeher-session') === 'active' } catch { return false }
}
const LanguageContext = createContext({ language: 'English', setLanguage: () => {} })
const ThemeContext = createContext({ dark: false, setDark: () => {} })
const ProfileContext = createContext({ profile: { name: 'Demo User', email: 'demo@safeher.test', phone: '', organization: '' }, setProfile: () => {} })
const useLanguage = () => useContext(LanguageContext).language
const useTheme = () => useContext(ThemeContext)
const translations = {
  'Amharic': {
    Home:'መነሻ', About:'ስለ እኛ', Services:'አገልግሎቶች', 'How it works':'እንዴት እንደሚሰራ', 'Safety guidelines':'የደህንነት መመሪያዎች', Contact:'ያግኙን',
    'Log in':'ግባ', 'Get started':'ይጀምሩ', Dashboard:'ዳሽቦርድ', 'Emergency alert':'የአደጋ ማስጠንቀቂያ',
    'Trusted contacts':'የታመኑ ግንኙነቶች', 'Location sharing':'የአካባቢ ማጋራት', 'Safety check-in':'የደህንነት ማረጋገጫ',
    'Safety reports':'የደህንነት ሪፖርቶች', 'Safety information':'የደህንነት መረጃ', Notifications:'ማሳወቂያዎች',
    'My profile':'የእኔ መገለጫ', Settings:'ቅንብሮች', Logout:'ውጣ', 'Good day,':'መልካም ቀን፣',
    'Welcome back':'እንኳን ደህና መጡ', 'Here is your safety overview for today.':'የዛሬ የደህንነት ማጠቃለያዎ ይህ ነው።',
    'Feel confident.':'በራስ መተማመን ይኑርዎት።', 'Stay connected.':'በግንኙነት ይቆዩ።',
    'Protection that stays with you':'ሁልጊዜ ከእርስዎ ጋር የሚሆን ጥበቃ',
    'Your safety, your community, your priority.':'ደህንነትዎ፣ ማህበረሰብዎ፣ ቅድሚያችን።',
    'SAFE HER brings trusted contacts, safety planning, and community information into one simple place.':'SAFE HER የታመኑ ግንኙነቶችን፣ የደህንነት እቅድን እና የማህበረሰብ መረጃን በአንድ ቀላል ቦታ ያቀርባል።',
    'Learn how it works':'እንዴት እንደሚሰራ ይወቁ', 'Trusted circle':'የታመኑ ሰዎች',
    'Safety check-ins':'የደህንነት ማረጋገጫዎች', 'Clear guidance':'ግልጽ መመሪያ',
    'Local reports':'የአካባቢ ሪፖርቶች', 'Safety status':'የደህንነት ሁኔታ',
    'Prepared':'ዝግጁ', 'Recent activity':'የቅርብ ጊዜ እንቅስቃሴ',
    'Today’s safety tip':'የዛሬ የደህንነት ምክር', 'Keep your phone charged':'ስልክዎን ቻርጅ ያድርጉ',
    'Safety is a right':'ደህንነት መብት ነው', 'Built around your needs':'በፍላጎትዎ ዙሪያ የተገነባ',
    'SAFE HER':'SAFE HER', 'Location preview':'የአካባቢ ቅድመ እይታ', 'Language':'ቋንቋ',
    'No check-ins created':'ምንም ማረጋገጫ አልተፈጠረም', 'Start a check-in':'ማረጋገጫ ይጀምሩ',
    'Previous check-ins':'ያለፉ ማረጋገጫዎች', 'Trusted contact':'የታመነ ግንኙነት',
    'Expected time':'የሚጠበቅበት ሰዓት', 'Optional message':'አማራጭ መልእክት',
    'No safety reports found':'ምንም የደህንነት ሪፖርት አልተገኘም',
    'View all':'ሁሉንም ይመልከቱ',
    'New report':'አዲስ ሪፖርት', 'Search reports':'ሪፖርቶችን ፈልግ',
    'Save demonstration report':'የሙከራ ሪፖርት አስቀምጥ',
    'Add contact':'ግንኙነት ጨምር', 'Save contact':'ግንኙነት አስቀምጥ', Edit:'አስተካክል', Delete:'ሰርዝ',
    'Choose the interface language':'የበይነገጽ ቋንቋ ይምረጡ',
    'Dark mode':'ጨለማ ገጽታ', 'Use a dark interface theme':'ጨለማ ገጽታን ይጠቀሙ',
    'Browser data':'የአሳሽ መረጃ', 'Demo records are stored in this browser':'የሙከራ መረጃዎች በዚህ አሳሽ ይቀመጣሉ',
    'Clear demo data':'የሙከራ መረጃን አጽዳ', 'Customize your local demo experience.':'የሙከራ ተሞክሮዎን ያብጁ።',
    'Search contacts':'ግንኙነቶችን ፈልግ', 'Contact name':'የግንኙነት ስም',
    'Phone number':'ስልክ ቁጥር', Relationship:'ግንኙነት', 'Email (optional)':'ኢሜይል (አማራጭ)',
    'Report title':'የሪፖርት ርዕስ', Category:'ምድብ', Description:'መግለጫ',
    'Location description (optional)':'የአካባቢ መግለጫ (አማራጭ)', Date:'ቀን',
    'Hold for SOS':'SOS ለማስጀመር ይጫኑ', 'People in your trusted circle':'በታመኑ ሰዎች ዝርዝርዎ ውስጥ ያሉ ሰዎች',
    'Save profile':'መገለጫ አስቀምጥ', 'Create demo check-in':'የሙከራ ማረጋገጫ ፍጠር',
    'Control this optional browser demonstration preference.':'ይህን አማራጭ የአሳሽ ማሳያ ምርጫ ይቆጣጠሩ።',
    'Create local check-in plans. No reminders are delivered.':'የአካባቢ ማረጋገጫ እቅድ ይፍጠሩ። አስታዋሾች አይላኩም።',
    'Report details stay in this temporary browser session.':'የሪፖርት ዝርዝሮች በዚህ ጊዜያዊ የአሳሽ ክፍለ ጊዜ ውስጥ ይቆያሉ።',
    'Original educational guidance for safer decisions.':'ለደህንነት የተሻሉ ውሳኔዎች የትምህርት መመሪያ።',
    'National women and youth empowerment platform':'የሴቶችና ወጣቶች ማብቃት መድረክ',
    'Together we rise.':'አብረን እንነሳ።', 'Together we lead.':'አብረን እንምራ።',
    'Together we are safe.':'አብረን ደህንነት እንኑር።',
    'A connected place for safety, learning, trusted relationships and opportunity.':'ለደህንነት፣ ለትምህርት፣ ለታመኑ ግንኙነቶችና ለዕድሎች የተቀናጀ መድረክ።',
    'Explore the platform':'መድረኩን ይመልከቱ', 'Our vision':'ራዕያችን',
    'Education, equity, opportunity and innovation.':'ትምህርት፣ እኩልነት፣ ዕድልና ፈጠራ።',
    'Designed for':'የተዘጋጀው ለ', 'Women and young people':'ሴቶችና ወጣቶች',
    'Students':'ተማሪዎች', 'Mentors':'አማካሪዎች', 'Community organizations':'የማህበረሰብ ድርጅቶች',
    'SAFE HER platform vision':'የSAFE HER መድረክ ራዕይ',
    'Learn':'ተማሩ', 'Connect':'ይገናኙ', 'Prepare':'ይዘጋጁ', 'Choose':'ይምረጡ',
    'Original guides':'ኦሪጅናል መመሪያዎች',
    'Local check-ins':'የአካባቢ ማረጋገጫዎች', 'Privacy controls':'የግላዊነት ቁጥጥሮች',
    'Tools for a safer, more connected day':'ለተሻለ ደህንነትና ግንኙነት መሳሪያዎች',
    'Explore the tools':'መሳሪያዎቹን ይመልከቱ',
    Education:'ትምህርት', Equity:'እኩልነት', Opportunity:'ዕድል', Innovation:'ፈጠራ',
    'Privacy policy':'የግላዊነት መመሪያ',
    'Choose the tools that fit your needs; each dashboard feature stays under your control.':'ለፍላጎትዎ የሚስማሙትን መሳሪያዎች ይምረጡ፤ እያንዳንዱ የዳሽቦርድ ባህሪ በእርስዎ ቁጥጥር ስር ነው።',
    'Read original, practical safety guidance.':'ኦሪጅናልና ተግባራዊ የደህንነት መመሪያ ያንብቡ።',
    'Choose the people in your trusted circle.':'በታመኑ ሰዎች ዝርዝርዎ ውስጥ የሚካተቱትን ይምረጡ።',
    'Create a local plan; no reminders are sent.':'የአካባቢ እቅድ ይፍጠሩ፤ አስታዋሾች አይላኩም።',
    'Keep demo reports in this browser session.':'የሙከራ ሪፖርቶችን በዚህ የአሳሽ ክፍለ ጊዜ ውስጥ ያቆዩ።',
    'Try simulated SOS; it contacts nobody.':'የማሳያ SOS ይሞክሩ፤ ማንንም አያነጋግርም።',
    'Use a permission-based location preview.':'በፈቃድ ላይ የተመሰረተ የአካባቢ ቅድመ እይታ ይጠቀሙ።',
    'Manage language, theme and browser data.':'ቋንቋ፣ ገጽታና የአሳሽ መረጃን ያስተዳድሩ።',
    'Manage your demo profile and local notifications.':'የሙከራ መገለጫዎንና የአካባቢ ማሳወቂያዎችን ያስተዳድሩ።',
    'Review notifications stored for this browser session.':'በዚህ የአሳሽ ክፍለ ጊዜ የተቀመጡ ማሳወቂያዎችን ይመልከቱ።',
    'Our mission':'ተልዕኳችን', 'Our goal':'ግባችን',
    'Empower women and youth through education, equity, opportunity and innovation.':'ሴቶችንና ወጣቶችን በትምህርት፣ በእኩልነት፣ በዕድልና በፈጠራ ማብቃት።',
    'A safer, more informed and connected community.':'የበለጠ ደህንነት ያለው፣ መረጃ የተሟላለትና የተገናኘ ማህበረሰብ።',
    'A frontend demo, not an emergency service.':'ይህ የፊት-ገጽ ማሳያ ነው፤ የአደጋ ጊዜ አገልግሎት አይደለም።',
    'No real alerts or messages are sent.':'እውነተኛ ማሳወቂያዎች ወይም መልዕክቶች አይላኩም።'
  }
}
const t = (language, text) => translations[language]?.[text] || text

const demoContacts = [
  { id: 1, name: 'Liya Bekele', phone: '+251 911 234 567', relationship: 'Sister', email: 'liya@example.demo' },
  { id: 2, name: 'Sara Alemu', phone: '+251 922 345 678', relationship: 'Friend', email: 'sara@example.demo' },
]
const articles = [
  { id: 1, category: 'Personal safety', title: 'Trust your instincts', text: 'If a place or situation feels uncomfortable, create distance and move toward a well-lit, populated area.' },
  { id: 2, category: 'Safe travel', title: 'Plan every journey', text: 'Share an itinerary only with people you trust, use reliable transport, and keep your phone charged.' },
  { id: 3, category: 'Digital privacy', title: 'Protect private accounts', text: 'Use unique passwords, enable two-factor authentication, and review app location permissions regularly.' },
]

function Logo({ light = false }) {
  return <Link className={`logo ${light ? 'logo-light' : ''}`} to="/"><span className="logo-mark"><Shield size={21} /></span><span>SAFE <b>HER</b></span></Link>
}

function PublicLayout({ children }) {
  const [open, setOpen] = useState(false)
  const { dark, setDark } = useTheme()
  const language = useLanguage()
  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    write('safeher-theme', next ? 'dark' : 'light')
  }
  const nav = [['Home','/'],['About','/about'],['Services','/services'],['How it works','/how-it-works'],['Safety guidelines','/guidelines'],['Contact','/contact']]
  return (
    <div className="public-page">
      <header className="navbar">
        <Logo />
        <nav className={open ? 'nav-open' : ''}>
          {nav.map(([label,path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{t(language,label)}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <button className="icon-button" onClick={toggleTheme} aria-label={dark?'Use light theme':'Use dark theme'}>{dark ? <Sun /> : <Moon />}</button>
          <Link className="button button-ghost" to="/login">{t(language,'Log in')}</Link>
          <Link className="button button-primary" to="/register">{t(language,'Get started')}</Link>
          <button className="icon-button menu-button" onClick={() => setOpen(!open)} aria-label="Open menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  )
}

function Footer() {
  const language=useLanguage()
  return <footer className="footer">
    <div className="footer-brand"><Logo light /><p>Your safety, your community, your priority.</p></div>
    <div><h4>Explore</h4><Link to="/about">{t(language,'About')}</Link><Link to="/services">{t(language,'Services')}</Link><Link to="/guidelines">{t(language,'Safety guidelines')}</Link></div>
    <div><h4>Account</h4><Link to="/login">{t(language,'Log in')}</Link><Link to="/register">Create account</Link><Link to="/privacy">Privacy policy</Link></div>
    <div><h4>Support</h4><Link to="/contact">{t(language,'Contact')}</Link><Link to="/terms">Terms</Link></div>
  </footer>
}

function Home() {
  const language=useLanguage()
  const tools=[
    {section:'01 / LEARN',title:'Safety information',description:'Read original, practical safety guidance.',path:'/dashboard/safety',Icon:BookOpen,tone:'lavender'},
    {section:'02 / CONNECT',title:'Trusted contacts',description:'Choose the people in your trusted circle.',path:'/dashboard/contacts',Icon:Users,tone:'rose'},
    {section:'03 / PREPARE',title:'Safety check-ins',description:'Create a local plan; no reminders are sent.',path:'/dashboard/check-in',Icon:CalendarCheck,tone:'blue'},
    {section:'04 / REPORT',title:'Safety reports',description:'Keep demo reports in this browser session.',path:'/dashboard/reports',Icon:Activity,tone:'peach'},
    {section:'05 / READY',title:'Emergency alert',description:'Try simulated SOS; it contacts nobody.',path:'/dashboard/emergency',Icon:ShieldAlert,tone:'rose'},
    {section:'06 / CONTROL',title:'Location preview',description:'Use a permission-based location preview.',path:'/dashboard/location',Icon:MapPin,tone:'blue'},
    {section:'07 / PREFERENCES',title:'Settings',description:'Manage language, theme and browser data.',path:'/dashboard/settings',Icon:SettingsIcon,tone:'lavender'},
    {section:'08 / UPDATES',title:'Notifications',description:'Review notifications stored for this browser session.',path:'/dashboard/notifications',Icon:Bell,tone:'peach'}
  ]
  return <PublicLayout>
    <section className="vision-hero">
      <div className="vision-copy">
        <span className="eyebrow"><HeartHandshake size={16}/> {t(language,'National women and youth empowerment platform')}</span>
        <div className="vision-wordmark">SAFE HER <span>ETHIOPIA</span></div>
        <h1>{t(language,'Together we rise.')}<br/><span>{t(language,'Together we lead.')}</span><br/>{t(language,'Together we are safe.')}</h1>
        <p className="vision-lede">{t(language,'A connected place for safety, learning, trusted relationships and opportunity.')}</p>
        <div className="hero-actions">
          <Link className="button button-primary button-large" to="/register">{t(language,'Get started')} <ChevronRight size={18}/></Link>
          <Link className="button button-soft button-large" to="/services">{t(language,'Explore the platform')}</Link>
        </div>
        <div className="audience-note">
          <strong>{t(language,'Designed for')}</strong>
          <div className="audience-chips">
            {[t(language,'Women and young people'),t(language,'Students'),t(language,'Mentors'),t(language,'Community organizations')].map(label=><span key={label}>{label}</span>)}
          </div>
        </div>
      </div>
      <aside className="vision-board" aria-label={t(language,'SAFE HER platform vision')}>
        <div className="vision-board-heading">
          <span>{t(language,'Our vision')}</span>
          <span className="vision-board-mark"><Shield size={17}/></span>
        </div>
        <div className="vision-orbit" aria-hidden="true"><i/><i/><i/><i/></div>
        <div className="vision-seal"><span><Shield size={38}/></span><strong>SAFE HER</strong><small>{t(language,'Women and young people')}</small></div>
        <div className="vision-value value-top">{t(language,'Education')}</div>
        <div className="vision-value value-right">{t(language,'Equity')}</div>
        <div className="vision-value value-bottom">{t(language,'Opportunity')}</div>
        <div className="vision-value value-left">{t(language,'Innovation')}</div>
        <div className="vision-board-caption">{t(language,'Education, equity, opportunity and innovation.')}</div>
        <p className="vision-board-notice">{t(language,'A frontend demo, not an emergency service.')}</p>
      </aside>
    </section>
    <section className="platform-section">
      <div className="platform-heading">
        <div><span className="eyebrow">{t(language,'Explore the tools')}</span><h2>{t(language,'Tools for a safer, more connected day')}</h2></div>
        <p>{t(language,'Choose the tools that fit your needs; each dashboard feature stays under your control.')}</p>
      </div>
      <div className="platform-grid">
        {tools.map(({section,title,description,path,Icon,tone})=><Link className="platform-card" to={path} key={title}>
          <div className="platform-card-top"><span className={`platform-icon ${tone}`}><Icon size={21}/></span><span className="platform-section-label">{section}</span></div>
          <h3>{t(language,title)}</h3><p>{t(language,description)}</p>
          <span className="platform-card-link">{t(language,'Explore the platform')} <ChevronRight size={16}/></span>
        </Link>)}
      </div>
    </section>
    <section className="mission-band">
      <div className="mission-copy">
        <span className="eyebrow">{t(language,'Our mission')}</span>
        <h2>{t(language,'Empower women and youth through education, equity, opportunity and innovation.')}</h2>
        <p><strong>{t(language,'Our goal')}:</strong> {t(language,'A safer, more informed and connected community.')}</p>
      </div>
      <div className="mission-pillars">
        {[[BookOpen,'Education'],[HeartHandshake,'Equity'],[ChevronRight,'Opportunity'],[Activity,'Innovation']].map(([Icon,label],index)=><div className="mission-pillar" key={label}>
          <span className="mission-pillar-icon"><Icon size={19}/></span><span className="mission-pillar-number">0{index+1}</span><strong>{t(language,label)}</strong>
        </div>)}
      </div>
    </section>
    <div className="home-demo-note" role="note"><LockKeyhole size={19}/><p><strong>{t(language,'A frontend demo, not an emergency service.')}</strong> {t(language,'No real alerts or messages are sent.')}</p><Link to="/privacy">{t(language,'Privacy policy')}</Link></div>
  </PublicLayout>
}

function SimplePublic({ title, subtitle, items }) {
  const language=useLanguage()
  return <PublicLayout><section className="inner-hero"><span className="eyebrow">SAFE HER</span><h1>{t(language,title)}</h1><p>{t(language,subtitle)}</p></section><section className="inner-grid">{items.map((item,i)=><article className="info-card" key={i}><div className="info-icon">{item.icon || <Shield/>}</div><h3>{t(language,item.title)}</h3><p>{t(language,item.text)}</p>{item.extra}</article>)}</section></PublicLayout>
}
function About(){return <SimplePublic title="Safety is a right" subtitle="SAFE HER is a women’s safety and protection concept designed for Ethiopia." items={[
  {title:'Our purpose',text:'Make practical safety tools and educational information easier to access.',icon:<HeartHandshake/>},
  {title:'Our approach',text:'Privacy-first, community-aware, and clear about every frontend-only limitation.',icon:<LockKeyhole/>},
  {title:'Our vision',text:'A future where every woman can move, study, work, and connect with confidence.',icon:<Eye/>}]}/>}
function Services(){return <SimplePublic title="Built around your needs" subtitle="Explore supportive tools designed for everyday confidence." items={[
  {title:'Trusted contacts',text:'Organize the people you choose to keep close.',icon:<Users/>},
  {title:'Safety check-ins',text:'Create local demonstration check-in plans.',icon:<CalendarCheck/>},
  {title:'Emergency readiness',text:'Prepare a simulated SOS flow without false claims.',icon:<ShieldAlert/>},
  {title:'Safety reports',text:'Document concerns privately on this device.',icon:<Activity/>},
  {title:'Safety information',text:'Read original educational guidance.',icon:<BookOpen/>},
  {title:'Location preferences',text:'Control geolocation and sharing preferences.',icon:<MapPin/>}]}/>}
function How(){return <SimplePublic title="How SAFE HER works" subtitle="A simple, human-centered safety experience." items={[
  {title:'1. Set up',text:'Create a demo profile and choose your privacy preferences.',icon:<User/>},
  {title:'2. Build trust',text:'Add trusted contacts and review the people you choose.',icon:<Users/>},
  {title:'3. Use with control',text:'Try emergency, check-in, location, and reporting tools locally.',icon:<Shield/>}]}/>}
function Guidelines(){return <SimplePublic title="Safety guidelines" subtitle="Practical reminders for emergencies and everyday situations." items={[
  {title:'Stay aware',text:'Notice exits, lighting, transport options, and nearby places of assistance.',icon:<Eye/>},
  {title:'Prepare a route',text:'Plan transport and tell a trusted person where you expect to be.',icon:<MapPin/>},
  {title:'Protect digital privacy',text:'Use strong passwords and share sensitive details only when necessary.',icon:<LockKeyhole/>}]}/>}

function Contact(){const [sent,setSent]=useState(false);return <PublicLayout><section className="inner-hero"><h1>Contact SAFE HER</h1><p>Send a demo message. This form does not transmit data to a server.</p></section><div className="form-shell"><form className="form-card" onSubmit={e=>{e.preventDefault();setSent(true)}}>{sent&&<div className="success-banner" role="status">Demo message acknowledged; nothing was saved or sent.</div>}<FormInput label="Full name" required/><FormInput label="Email" type="email" required/><label>Message<textarea required placeholder="How can we help?" /></label><button className="button button-primary">Send demo message</button></form></div></PublicLayout>}
function Privacy(){return <PublicLayout><section className="legal-page"><h1>Privacy policy</h1><p>This frontend demo stores preferences such as theme and language in localStorage. Profile information, trusted contacts, check-ins, reports, alert history, and profile images are stored only in temporary sessionStorage and are removed when the browser tab session ends. Browser storage is not secure; do not enter real passwords, emergency details, contact details, reports, or location data.</p><p>Location coordinates are held in page memory only and are never transmitted. Clearing browser storage removes the demo information.</p></section></PublicLayout>}
function Terms(){return <PublicLayout><section className="legal-page"><h1>Terms and conditions</h1><p>This is a demonstration platform, not an emergency service. It must not replace local emergency authorities or professional safety support.</p></section></PublicLayout>}

function FormInput({label,type='text',error,...props}) {
  const language=useLanguage()
  return <label>{t(language,label)}<input type={type} {...props}/>{error&&<small className="field-error">{t(language,error)}</small>}</label>
}

function AuthPage({register=false}) {
  const navigate = useNavigate()
  const {setProfile}=useContext(ProfileContext)
  const [error,setError]=useState('')
  const [forgot,setForgot]=useState(false)
  const [forgotSent,setForgotSent]=useState(false)
  const submit=(e)=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    if(forgot){setForgotSent(true);return}
    if(register && data.get('password')!==data.get('confirm')) {setError('Passwords do not match');return}
    if(register && !data.get('privacy')) {setError('Please agree to the demo privacy notice');return}
    const profile={name:data.get('name')||'Demo User',email:data.get('email')||'demo@safeher.test',phone:'',organization:data.get('organization')||''}
    if(!writePrivate('safeher-profile',profile)){setError('This browser session cannot store demo profile data. Check your privacy settings and try again.');return}
    try { sessionStorage.setItem('safeher-session','active') } catch { setError('This browser session cannot keep a demo login. Check your privacy settings and try again.');return }
    setProfile(profile)
    navigate('/dashboard')
  }
  return <div className="auth-page"><div className="auth-logo"><Logo/></div><div className="auth-card"><span className="auth-icon"><Shield/></span><h1>{forgot?'Reset your password':register?'Create your account':'Welcome back'}</h1><p>{forgot?'Enter your email for a local demo reset.':register?'Set up your SAFE HER demo profile.':'Log in to continue to your demo dashboard.'}</p><form onSubmit={submit}>
    {error&&<div className="error-banner">{error}</div>}
    {forgotSent&&<div className="success-banner" role="status">Password reset is not available in this frontend demo. No email was sent.</div>}
    {register&&<FormInput label="Full name" name="name" required/>}
    <FormInput label="Email address" name="email" type="email" required/>
    {!forgot&&<FormInput label="Password" name="password" type="password" required/>}
    {register&&<><FormInput label="Confirm password" name="confirm" type="password" required/><FormInput label="University or organization (optional)" name="organization"/><label className="checkbox-row"><input name="privacy" type="checkbox"/>I understand this is a frontend demo and do not store real sensitive information.</label></>}
    {forgot?<><button className="button button-primary auth-submit">Request demo reset</button><button className="link-button" type="button" onClick={()=>{setForgot(false);setForgotSent(false)}}>Back to login</button></>:<button className="button button-primary auth-submit">{register?'Create demo account':'Log in'}</button>}
  </form>{!forgot&&!register&&<button className="link-button" type="button" onClick={()=>setForgot(true)}>Forgot password?</button>}<div className="auth-switch">{register?'Already have an account?':'New to SAFE HER?'} <Link to={register?'/login':'/register'}>{register?'Log in':'Create account'}</Link></div></div></div>
}

function DashboardLayout({children}) {
  const navigate=useNavigate()
  const [open,setOpen]=useState(false)
  const {dark,setDark}=useTheme()
  const language=useLanguage()
  const {profile}=useContext(ProfileContext)
  const links=[
    ['/dashboard','Dashboard',LayoutDashboard],['/dashboard/emergency','Emergency alert',ShieldAlert],['/dashboard/contacts','Trusted contacts',Users],
    ['/dashboard/location','Location sharing',MapPin],['/dashboard/check-in','Safety check-in',CalendarCheck],['/dashboard/reports','Safety reports',Activity],
    ['/dashboard/safety','Safety information',BookOpen],['/dashboard/notifications','Notifications',Bell],['/dashboard/profile','My profile',User],
    ['/dashboard/settings','Settings',SettingsIcon]
  ]
  const [logoutError,setLogoutError]=useState('')
  const logout=()=>{try{sessionStorage.removeItem('safeher-session');navigate('/login')}catch{setLogoutError('Could not clear the demo session. Please close this tab to end it.')}}
  return <div className="dashboard-shell"><aside id="dashboard-navigation" className={open?'sidebar open':'sidebar'}><div className="sidebar-logo"><Logo/><button aria-label="Close navigation" onClick={()=>setOpen(false)}><X/></button></div><nav>{links.map(([path,label,Icon])=><NavLink key={path} to={path} end={path==='/dashboard'} onClick={()=>setOpen(false)}><Icon/><span>{t(language,label)}</span></NavLink>)}</nav><button type="button" className="sidebar-logout" onClick={logout}><LogOut/>{t(language,'Logout')}</button></aside>{open&&<div className="sidebar-backdrop" onClick={()=>setOpen(false)}/>}<main className="dashboard-main"><header className="dashboard-header"><button className="icon-button mobile-menu" aria-label="Open dashboard navigation" aria-expanded={open} aria-controls="dashboard-navigation" onClick={()=>setOpen(true)}><Menu/></button><div><small>{t(language,'Good day,')}</small><strong>{profile.name}</strong></div><div className="header-actions"><button type="button" className="icon-button" aria-label={dark?'Use light theme':'Use dark theme'} onClick={()=>{const next=!dark;setDark(next);write('safeher-theme',next?'dark':'light')}}>{dark?<Sun/>:<Moon/>}</button><Link className="icon-button" aria-label={t(language,'Notifications')} to="/dashboard/notifications"><Bell/></Link><Link className="header-avatar" aria-label={t(language,'My profile')} to="/dashboard/profile">{profile.name?.[0]||'D'}</Link></div></header><div className="dashboard-content">{logoutError&&<div className="error-banner" role="alert">{logoutError}</div>}<p className="session-notice" role="note">Demonstration only: use fictional details. Private demo records remain in this temporary browser tab and are not sent.</p>{children}</div></main></div>
}
function ProtectedRoute({children}){return hasDemoSession()?<DashboardLayout>{children}</DashboardLayout>:<Navigate to="/login"/>}

function PageTitle({title,subtitle,action}){const language=useLanguage();return <div className="page-title"><div><h1>{t(language,title)}</h1>{subtitle&&<p>{t(language,subtitle)}</p>}</div>{action}</div>}
function Card({children,className=''}){return <section className={`dashboard-card ${className}`}>{children}</section>}

function Dashboard(){
  const language=useLanguage()
  const {profile}=useContext(ProfileContext)
  const contacts=readPrivateArray('safeher-contacts',demoContacts)
  const reports=readPrivateArray('safeher-reports')
  return <><PageTitle title={`${t(language,'Welcome back')}, ${profile.name}`} subtitle={t(language,'Here is your safety overview for today.')}/><div className="dashboard-grid"><Card className="sos-card"><div><span className="status-pill"><span></span>Ready</span><h2>{t(language,'Emergency alert')}</h2><p>Prepare a simulated alert for your trusted circle.</p></div><Link className="sos-button" to="/dashboard/emergency"><ShieldAlert/><span>{t(language,'Hold for SOS')}</span></Link></Card><Card><div className="card-heading"><div><span className="card-icon purple"><Users/></span><h3>{t(language,'Trusted contacts')}</h3></div><Link to="/dashboard/contacts">View all</Link></div><strong className="big-number">{contacts.length}</strong><p>{t(language,'People in your trusted circle')}</p></Card><Card><div className="card-heading"><div><span className="card-icon pink"><Shield/></span><h3>Safety status</h3></div></div><strong className="status-ready">Prepared</strong><p>Review your plan regularly</p></Card></div><div className="dashboard-lower"><Card><div className="card-heading"><h3>Recent activity</h3><Link to="/dashboard/notifications">View all</Link></div><div className="activity-list">{[['Profile updated','Demo account setup','2h'],['Trusted circle',`${contacts.length} contacts available`,'Yesterday'],['Safety report','Reports: '+reports.length,'This week']].map((a,i)=><div className="activity-row" key={i}><span className={i===0?'purple':i===1?'pink':'blue'}><Activity/></span><div><strong>{a[0]}</strong><small>{a[1]}</small></div><time>{a[2]}</time></div>)}</div></Card><Card><div className="card-heading"><h3>Today’s safety tip</h3><span className="card-icon blue"><BookOpen/></span></div><div className="tip-box"><Shield/><h3>Keep your phone charged</h3><p>A simple habit that helps you stay connected and access information when needed.</p></div></Card></div></>
}

function Emergency(){
  const [modal,setModal]=useState(false),[status,setStatus]=useState('Ready'),[error,setError]=useState(''),[history,setHistory]=useState(()=>readPrivateArray('safeher-alerts'))
  const contacts=readPrivateArray('safeher-contacts',demoContacts)
  const [selected,setSelected]=useState(()=>contacts.map(contact=>contact.id))
  const activate=()=>{
    const item={id:timestamp(),status:'Demo alert simulated',time:new Date().toLocaleString(),selectedCount:selected.length}
    const next=[item,...history]
    if(!writePrivate('safeher-alerts',next)){setError('Could not save this demo record in this browser session.');return}
    setHistory(next);setStatus('Simulated');setModal(false);setError('')
  }
  const cancel=(id)=>{const next=history.map(item=>item.id===id?{...item,status:'Cancelled',cancelled:true}:item);if(!writePrivate('safeher-alerts',next)){setError('Could not update this demo record in this browser session.');return}setHistory(next)}
  const toggleContact=id=>setSelected(current=>current.includes(id)?current.filter(value=>value!==id):[...current,id])
  return <><PageTitle title="Emergency alert" subtitle="Prepare a local, simulated SOS demonstration."/><div className="emergency-grid"><Card className="emergency-action"><span className="status-pill"><span></span>{status}</span><button className="large-sos" aria-label="Open simulated SOS confirmation" onClick={()=>{setError('');setModal(true)}}><ShieldAlert/><strong>SOS</strong><small>Activate demo alert</small></button><p>No real alert will be sent. Actual emergency delivery requires a secure backend and notification service.</p></Card><Card><h3>Select trusted contacts</h3>{contacts.length===0?<p className="privacy-note">Add a trusted contact before creating a demo alert.</p>:contacts.map(contact=><label className="person-row" key={contact.id}><span className="person-avatar">{contact.name[0]}</span><span className="person-details"><strong>{contact.name}</strong><small>{contact.phone}</small></span><input type="checkbox" checked={selected.includes(contact.id)} onChange={()=>toggleContact(contact.id)} aria-label={`Select ${contact.name}`}/></label>)}</Card></div>{error&&<div className="error-banner" role="alert">{error}</div>}<Card><h3>Alert history</h3>{history.length===0?<div className="empty-state"><Clock3/><p>No simulated alerts yet</p></div>:history.map(item=><div className="history-row" key={item.id}><div><strong>{item.status}</strong><small>{item.time} · {item.selectedCount} demo contacts selected</small></div>{!item.cancelled&&<button className="button button-soft" onClick={()=>cancel(item.id)}>Cancel</button>}</div>)}</Card>{modal&&<Modal title="Activate simulated SOS?" onClose={()=>setModal(false)}><p>This only creates a local demonstration status. It does not contact anyone or emergency services. The optional message is not saved.</p><textarea aria-label="Optional demo alert message" placeholder="Optional demo message"/>{selected.length===0&&<div className="error-banner" role="alert">Select at least one trusted contact for this demo alert.</div>}<div className="modal-actions"><button className="button button-soft" onClick={()=>setModal(false)}>Cancel</button><button className="button button-danger" disabled={!selected.length} onClick={activate}>Activate demo</button></div></Modal>}</>
}

function Modal({title,onClose,children}){
  const closeRef=useRef(null)
  useEffect(()=>{
    closeRef.current?.focus()
    const onKeyDown=event=>{if(event.key==='Escape')onClose()}
    window.addEventListener('keydown',onKeyDown)
    return ()=>window.removeEventListener('keydown',onKeyDown)
  },[onClose])
  return <div className="modal-backdrop"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-header"><h2 id="modal-title">{title}</h2><button ref={closeRef} type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X/></button></div>{children}</div></div>
}

function Contacts(){
  const language=useLanguage()
  const [contacts,setContacts]=useState(()=> {
    const saved=readPrivate('safeher-contacts',demoContacts)
    return Array.isArray(saved)?saved:demoContacts
  })
  const [search,setSearch]=useState('')
  const [editing,setEditing]=useState(null)
  const [feedback,setFeedback]=useState(null)
  const save=(e)=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const name=String(data.get('name')||'').trim()
    const phone=String(data.get('phone')||'').trim()
    const relationship=String(data.get('relationship')||'').trim()
    const email=String(data.get('email')||'').trim()
    if(!name||!phone||!relationship){
      setFeedback({type:'error',message:'Name, phone number, and relationship are required.'})
      return
    }
    const normalizePhone=value=>value.replace(/\D/g,'')
    if(normalizePhone(phone).length<7){
      setFeedback({type:'error',message:'Enter a valid phone number with at least 7 digits.'})
      return
    }
    const isEditing=Boolean(editing?.id)
    const duplicate=contacts.some(contact=>
      (!isEditing||contact.id!==editing.id)&&(
        normalizePhone(contact.phone||'')===normalizePhone(phone)||
        (email&&contact.email?.trim().toLowerCase()===email.toLowerCase())
      )
    )
    if(duplicate){
      setFeedback({type:'error',message:'A contact with this phone number or email already exists.'})
      return
    }
    const item={id:editing?.id||timestamp(),name,phone,relationship,email}
    const next=isEditing?contacts.map(contact=>contact.id===editing.id?item:contact):[...contacts,item]
    const stored=writePrivate('safeher-contacts',next)
    setContacts(next)
    setEditing(null)
    setFeedback(stored?{type:'success',message:isEditing?'Contact updated successfully.':'Contact saved successfully.'}:{type:'error',message:'Contact is available until this tab closes, but could not be saved to this browser session.'})
  }
  const remove=(id)=>{
    const next=contacts.filter(contact=>contact.id!==id)
    const stored=writePrivate('safeher-contacts',next)
    setContacts(next)
    setFeedback(stored?{type:'success',message:'Contact deleted successfully.'}:{type:'error',message:'Contact was removed from this view, but could not be saved to this browser session.'})
  }
  const filtered=contacts.filter(c=>`${c.name} ${c.phone} ${c.relationship} ${c.email||''}`.toLowerCase().includes(search.toLowerCase()))
  return <><PageTitle title={`${t(language,'Trusted contacts')} (${contacts.length})`} subtitle="Manage the people in your trusted circle." action={<button type="button" className="button button-primary" onClick={()=>{setFeedback(null);setEditing({})}}><Plus/>{t(language,'Add contact')}</button>}/>{feedback&&(!editing||feedback.type!=='error')&&<div className={`${feedback.type}-banner contact-feedback`} role={feedback.type==='error'?'alert':'status'}>{feedback.message}</div>}<Card><div className="search-field"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t(language,'Search contacts')} aria-label={t(language,'Search contacts')}/></div>{filtered.length===0?<div className="empty-state"><Users/><p>{contacts.length?'No matching contacts':'No trusted contacts yet. Add one to get started.'}</p></div>:<div className="contact-grid">{filtered.map(c=><div className="contact-card" key={c.id}><div className="person-row"><span className="person-avatar">{c.name[0]}</span><div><strong>{c.name}</strong><small>{c.relationship}</small></div></div><p><Phone/> {c.phone}</p><p><Eye/> {c.email||'No email added'}</p><div className="card-actions"><button type="button" onClick={()=>{setFeedback(null);setEditing(c)}}>{t(language,'Edit')}</button><button type="button" className="danger-text" onClick={()=>remove(c.id)}><Trash2/> {t(language,'Delete')}</button></div></div>)}</div>}</Card>{editing&&<Modal title={editing.id?'Edit trusted contact':t(language,'Add contact')} onClose={()=>{setEditing(null);setFeedback(null)}}><form key={editing.id||'new-contact'} onSubmit={save} className="modal-form"><p className="privacy-note">Use fictional demo details only. Contact details remain in this temporary tab session.</p>{feedback?.type==='error'&&<div className="error-banner" role="alert">{feedback.message}</div>}<FormInput label="Contact name" name="name" defaultValue={editing.name||''} required/><FormInput label="Phone number" name="phone" type="tel" defaultValue={editing.phone||''} required/><FormInput label="Relationship" name="relationship" defaultValue={editing.relationship||''} required/><FormInput label="Email (optional)" name="email" type="email" defaultValue={editing.email||''}/><button className="button button-primary">{t(language,'Save contact')}</button></form></Modal>}</>
}

function LocationSharing(){
  const [enabled,setEnabled]=useState(false)
  const [duration,setDuration]=useState('30')
  const [coords,setCoords]=useState(null)
  const [requesting,setRequesting]=useState(false)
  const [message,setMessage]=useState('')
  useEffect(()=>{
    if(!enabled)return undefined
    const timer=window.setTimeout(()=>{setEnabled(false);setCoords(null);setMessage('The local location preview ended after the selected duration.')},Number(duration)*60*1000)
    return ()=>window.clearTimeout(timer)
  },[enabled,duration])
  const toggle=()=>{
    setMessage('')
    if(enabled){setEnabled(false);setCoords(null);setMessage('Location preview disabled. No coordinates were saved or sent.');return}
    if(!window.isSecureContext){setMessage('Browser location requires a secure connection (HTTPS or localhost).');return}
    if(!navigator.geolocation){setMessage('This browser does not support location access.');return}
    setRequesting(true)
    navigator.geolocation.getCurrentPosition(position=>{
      setCoords({lat:position.coords.latitude.toFixed(5),lng:position.coords.longitude.toFixed(5)})
      setEnabled(true);setRequesting(false);setMessage('Location preview enabled in this page only for the selected duration.')
    },error=>{
      const descriptions={1:'Location permission was denied. Allow it in your browser settings if you want to try again.',2:'Your location is currently unavailable. Try again when location services are available.',3:'The location request timed out. You can try again.'}
      setEnabled(false);setCoords(null);setRequesting(false)
      setMessage(descriptions[error.code]||'Location could not be accessed. No location was saved.')
    },{enableHighAccuracy:false,timeout:10000,maximumAge:0})
  }
  return <><PageTitle title="Location sharing" subtitle="Control this optional browser demonstration preference."/><div className="location-grid"><Card><div className="map-preview" role="img" aria-label="Illustrative map preview"><div className="map-road road-one"/><div className="map-road road-two"/><span className="map-pin"><MapPin/></span></div><div className="location-meta"><div><small>{coords?'Current location preview':'Illustrative sample area'}</small><strong>{coords?`${coords.lat}, ${coords.lng}`:'Addis Ababa, Ethiopia (sample)'}</strong></div><span className={enabled?'status-live':'status-off'}>{enabled?'Preview enabled':'Not enabled'}</span></div></Card><Card><h3>Location preview</h3><p>Allow location only by pressing the button below. Browser permission is requested then; it is never collected automatically.</p><label>Preview duration<select aria-label="Preview duration" value={duration} onChange={e=>setDuration(e.target.value)} disabled={enabled}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">1 hour</option></select></label>{message&&<div className={enabled?'success-banner':'error-banner'} role={enabled?'status':'alert'}>{message}</div>}<button type="button" className={`button ${enabled?'button-danger':'button-primary'} full-button`} onClick={toggle} disabled={requesting} aria-busy={requesting}>{requesting?'Requesting permission…':enabled?'Disable location preview':'Allow location preview'}</button><small className="privacy-note">Coordinates remain in page memory only. They are never stored or sent to anyone; the preview stops after its duration or when you leave this page.</small></Card></div></>
}

function CheckIn(){
  const [items,setItems]=useState(()=>readPrivateArray('safeher-checkins'))
  const [error,setError]=useState('')
  const [success,setSuccess]=useState('')
  const contacts=readPrivateArray('safeher-contacts',demoContacts)
  const [minTime]=useState(()=>new Date(timestamp()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16))
  const submit=e=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const expectedTime=data.get('time')
    if(new Date(expectedTime).getTime()<=timestamp()){setError('Choose a future check-in time.');return}
    const contact=contacts.find(item=>String(item.id)===data.get('contact'))
    if(!contact){setError('Choose a trusted contact before creating a check-in.');return}
    const item={id:timestamp(),contact:contact.name,time:expectedTime,message:String(data.get('message')||''),status:'Demo scheduled'}
    const next=[item,...items]
    if(!writePrivate('safeher-checkins',next)){setError('Could not save this check-in in the current browser session.');return}
    setItems(next);setError('');setSuccess('Demo check-in saved. No reminder was sent.');e.currentTarget.reset()
  }
  const cancel=id=>{const next=items.map(item=>item.id===id?{...item,status:'Cancelled'}:item);if(!writePrivate('safeher-checkins',next)){setError('Could not update this check-in in the current browser session.');return}setItems(next);setSuccess('Demo check-in cancelled.')}
  return <><PageTitle title="Safety check-in" subtitle="Create local check-in plans. No reminders are delivered."/><div className="two-column"><Card><h3>Start a check-in</h3>{error&&<div className="error-banner" role="alert">{error}</div>}{success&&<div className="success-banner" role="status">{success}</div>}{contacts.length===0?<p>Add a trusted contact to create a check-in.</p>:<form className="stacked-form" onSubmit={submit}><label>Trusted contact<select name="contact" required defaultValue=""><option value="" disabled>Select a contact</option>{contacts.map(contact=><option key={contact.id} value={contact.id}>{contact.name}</option>)}</select></label><FormInput label="Expected time" name="time" type="datetime-local" min={minTime} required/><label>Optional message<textarea name="message" placeholder="Add a local note"/></label><button className="button button-primary">Create demo check-in</button></form>}</Card><Card><h3>Previous check-ins</h3>{items.length===0?<div className="empty-state"><CalendarCheck/><p>No check-ins created</p></div>:items.map(item=><div className="history-row" key={item.id}><div><strong>{item.contact}</strong><small>{item.time} · {item.status}</small></div>{item.status!=='Cancelled'&&<button className="button button-soft" onClick={()=>cancel(item.id)}>Cancel</button>}</div>)}</Card></div></>
}

function Reports(){
  const [items,setItems]=useState(()=>readPrivateArray('safeher-reports')),[search,setSearch]=useState(''),[editing,setEditing]=useState(null),[feedback,setFeedback]=useState(null)
  const [today]=useState(()=>new Date().toISOString().slice(0,10))
  const submit=e=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const isEditing=Boolean(editing?.id)
    const item={id:editing?.id||timestamp(),title:String(data.get('title')||'').trim(),category:data.get('category'),description:String(data.get('description')||'').trim(),location:String(data.get('location')||'').trim(),date:data.get('date'),status:editing?.status||'Under review'}
    if(!item.title||!item.description||!item.date){setFeedback({type:'error',message:'Title, description, and date are required.'});return}
    const next=isEditing?items.map(report=>report.id===editing.id?item:report):[item,...items]
    if(!writePrivate('safeher-reports',next)){setFeedback({type:'error',message:'Could not save this private report in the current browser session.'});return}
    setItems(next);setEditing(null);setFeedback({type:'success',message:isEditing?'Demo report updated.':'Demo report saved privately in this session.'})
  }
  const remove=id=>{const next=items.filter(item=>item.id!==id);if(!writePrivate('safeher-reports',next)){setFeedback({type:'error',message:'Could not delete the report in this browser session.'});return}setItems(next);setFeedback({type:'success',message:'Demo report deleted.'})}
  const filtered=items.filter(i=>`${i.title} ${i.category}`.toLowerCase().includes(search.toLowerCase()))
  return <><PageTitle title="Safety reports" subtitle="Report details stay in this temporary browser session." action={<button type="button" className="button button-primary" onClick={()=>{setFeedback(null);setEditing({})}}><Plus/>New report</button>}/>{feedback&&<div className={`${feedback.type}-banner contact-feedback`} role={feedback.type==='error'?'alert':'status'}>{feedback.message}</div>}<Card><div className="search-field"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search reports" aria-label="Search safety reports"/></div>{filtered.length===0?<div className="empty-state"><Activity/><p>No safety reports found</p></div>:<div className="report-list">{filtered.map(report=><article className="report-row" key={report.id}><div><span className="status-pill"><span></span>{report.status}</span><h3>{report.title}</h3><p>{report.category} · {report.location||'Location not specified'}</p><details className="report-details"><summary>View report details</summary><p>{report.description}</p><small>{report.date}</small></details></div><div className="card-actions"><button type="button" onClick={()=>{setFeedback(null);setEditing(report)}}>Edit</button><button type="button" className="danger-text" onClick={()=>remove(report.id)}>Delete</button></div></article>)}</div>}</Card>{editing&&<Modal title={editing.id?'Edit report':'New safety report'} onClose={()=>{setEditing(null);setFeedback(null)}}><form className="modal-form" onSubmit={submit}><p className="privacy-note">Use fictional demonstration details only. Report data stays in this temporary tab session.</p>{feedback?.type==='error'&&<div className="error-banner" role="alert">{feedback.message}</div>}<FormInput label="Report title" name="title" defaultValue={editing.title||''} required/><label>Category<select name="category" defaultValue={editing.category||'Unsafe location'}>{['Unsafe location','Harassment concern','Poor lighting','Public transport safety concern','Other safety concern'].map(category=><option key={category}>{category}</option>)}</select></label><label>Description<textarea name="description" defaultValue={editing.description||''} required/></label><FormInput label="Location description (optional)" name="location" defaultValue={editing.location||''}/><FormInput label="Date" name="date" type="date" defaultValue={editing.date||today} required/><button className="button button-primary">Save demonstration report</button></form></Modal>}</>
}

function SafetyInformation(){
  const [search,setSearch]=useState(''),[category,setCategory]=useState('All'),[favorites,setFavorites]=useState(read('safeher-favorites',[]))
  const [storageError,setStorageError]=useState('')
  const cats=['All','Personal safety','Safe travel','Digital privacy']
  const items=articles.filter(a=>(category==='All'||a.category===category)&&`${a.title} ${a.text}`.toLowerCase().includes(search.toLowerCase()))
  const toggle=id=>{const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];if(!write('safeher-favorites',next)){setStorageError('Favorites could not be saved in this browser.');return}setFavorites(next);setStorageError('')}
  return <><PageTitle title="Safety information" subtitle="Original educational guidance for safer decisions."/><div className="filter-bar"><div className="search-field"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search safety articles" aria-label="Search safety articles"/></div><div className="filter-pills" role="group" aria-label="Filter safety topics">{cats.map(c=><button type="button" className={category===c?'active':''} aria-pressed={category===c} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>{storageError&&<div className="error-banner" role="alert">{storageError}</div>}<div className="article-grid">{items.length===0?<div className="empty-state"><BookOpen/><p>No safety articles match your search.</p></div>:items.map(a=><article className="article-card" key={a.id}><div className="article-art"><BookOpen/></div><span>{a.category}</span><h3>{a.title}</h3><p>{a.text}</p><button type="button" className={`save-button ${favorites.includes(a.id)?'saved':''}`} aria-pressed={favorites.includes(a.id)} onClick={()=>toggle(a.id)}>{favorites.includes(a.id)?'Saved':'Save article'}</button></article>)}</div></>
}

function Notifications(){
  const [items,setItems]=useState(()=>readPrivateArray('safeher-notifications',[{id:1,title:'Welcome to SAFE HER',text:'Your local demo workspace is ready.',category:'System',read:false},{id:2,title:'Safety tip',text:'Review your trusted contacts regularly.',category:'Safety tip',read:true}]))
  const [error,setError]=useState('')
  const update=next=>{if(!writePrivate('safeher-notifications',next)){setError('Could not update notifications in this browser session.');return}setItems(next);setError('')}
  return <><PageTitle title="Notifications" subtitle="Local demonstration notifications only." action={<button className="button button-soft" onClick={()=>update(items.map(i=>({...i,read:true})))}>Mark all read</button>}/>{error&&<div className="error-banner" role="alert">{error}</div>}<Card><div className="notification-list">{items.length===0?<div className="empty-state"><Bell/><p>No local demo notifications</p></div>:items.map(n=><div className={`notification-row ${n.read?'':'unread'}`} key={n.id}><span className="card-icon purple"><Bell/></span><div><strong>{n.title}</strong><p>{n.text}</p><small>{n.category} · Local demo</small></div><button type="button" className="icon-button" aria-label={`Delete ${n.title}`} onClick={()=>update(items.filter(i=>i.id!==n.id))}><Trash2/></button></div>)}</div></Card></>
}
function Profile(){
  const {profile,setProfile}=useContext(ProfileContext)
  const [preview,setPreview]=useState(()=>readPrivate('safeher-avatar',''))
  const [feedback,setFeedback]=useState(null)
  const fileInput=useRef(null)
  const submit=e=>{e.preventDefault();const d=new FormData(e.currentTarget);const next={name:String(d.get('name')||'').trim(),email:String(d.get('email')||'').trim(),phone:String(d.get('phone')||'').trim(),organization:String(d.get('organization')||'').trim()};if(!next.name||!next.email){setFeedback({type:'error',message:'Name and email are required.'});return}if(!writePrivate('safeher-profile',next)){setFeedback({type:'error',message:'Could not save your profile in this browser session.'});return}setProfile(next);setFeedback({type:'success',message:'Profile saved for this browser session.'})}
  const picture=e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){setFeedback({type:'error',message:'Choose an image file.'});return}const reader=new FileReader();reader.onerror=()=>setFeedback({type:'error',message:'The image could not be read.'});reader.onload=()=>{if(!writePrivate('safeher-avatar',reader.result)){setFeedback({type:'error',message:'The image could not be stored in this browser session.'});return}setPreview(reader.result);setFeedback({type:'success',message:'Profile picture updated for this session.'})};reader.readAsDataURL(file)}
  return <><PageTitle title="My profile" subtitle="Manage your local demonstration profile."/><div className="profile-layout"><Card className="profile-summary"><div className="profile-avatar">{preview?<img src={preview} alt="Profile preview"/>:profile.name?.[0]||'D'}</div><h3>{profile.name}</h3><p>{profile.email}</p><button type="button" className="button button-soft" onClick={()=>fileInput.current?.click()}>Change picture</button><input ref={fileInput} className="visually-hidden-file" aria-label="Choose profile picture" type="file" accept="image/*" onChange={picture}/></Card><Card>{feedback&&<div className={`${feedback.type}-banner`} role={feedback.type==='error'?'alert':'status'}>{feedback.message}</div>}<form className="profile-form" onSubmit={submit}><p className="privacy-note">Use fictional demo details only. Profile information stays in this temporary tab session.</p><FormInput label="Full name" name="name" defaultValue={profile.name} required/><FormInput label="Email" name="email" type="email" defaultValue={profile.email} required/><FormInput label="Phone number" name="phone" defaultValue={profile.phone}/><FormInput label="University or organization" name="organization" defaultValue={profile.organization}/><button className="button button-primary">Save profile</button></form></Card></div></>
}
function Settings(){
  const {language,setLanguage}=useContext(LanguageContext)
  const {dark,setDark}=useTheme()
  const toggleTheme=()=>{const next=!dark;setDark(next);write('safeher-theme',next?'dark':'light');document.documentElement.dataset.theme=next?'dark':'light'}
  const [clearError,setClearError]=useState('')
  return <><PageTitle title={t(language,'Settings')} subtitle={t(language,'Customize your local demo experience.')}/><div className="settings-list">{clearError&&<div className="error-banner" role="alert">{clearError}</div>}<Card><div className="setting-row"><span className="card-icon purple"><Languages/></span><div><strong>{t(language,'Language')}</strong><small>{t(language,'Choose the interface language')}</small></div><select aria-label={t(language,'Choose the interface language')} value={language} onChange={e=>{setLanguage(e.target.value);write('safeher-language',e.target.value)}}><option value="English">English</option><option value="Amharic">{language==='Amharic'?'አማርኛ':'Amharic'}</option></select></div></Card><Card><div className="setting-row"><span className="card-icon pink">{dark?<Sun/>:<Moon/>}</span><div><strong>{t(language,'Dark mode')}</strong><small>{t(language,'Use a dark interface theme')}</small></div><button type="button" className={`toggle ${dark?'on':''}`} aria-label={t(language,'Dark mode')} aria-pressed={dark} onClick={toggleTheme}><span/></button></div></Card><Card><div className="setting-row"><span className="card-icon blue"><LockKeyhole/></span><div><strong>{t(language,'Browser data')}</strong><small>{t(language,'Demo records are stored in this browser')}</small></div><button type="button" className="button button-soft" onClick={()=>{if(confirm('Clear SAFE HER demo storage?')){try{localStorage.clear();sessionStorage.clear();window.location.reload()}catch{setClearError('Browser storage could not be cleared. Please clear this site data in your browser settings.')}}}}>{t(language,'Clear demo data')}</button></div></Card></div></>
}
function AdminDashboard(){
  const reports=readPrivateArray('safeher-reports')
  return <><PageTitle title="Administrator demo" subtitle="Sample management view. No real authorization is implemented."/><div className="dashboard-grid"><Card><strong className="big-number">1,284</strong><p>Sample users</p></Card><Card><strong className="big-number">{reports.length}</strong><p>Local safety reports</p></Card><Card><strong className="big-number">12</strong><p>Safety articles</p></Card></div><Card><h3>Recent report activity</h3>{reports.length?reports.map(r=><div className="history-row" key={r.id}><div><strong>{r.title}</strong><small>{r.category}</small></div><span className="status-pill"><span></span>{r.status}</span></div>):<div className="empty-state"><Activity/><p>No local reports submitted</p></div>}</Card></>
}
function NotFound(){return <div className="not-found"><Shield/><h1>404</h1><h2>Page not found</h2><Link className="button button-primary" to="/">Back home</Link></div>}

export default function App(){
  const [language,setLanguage]=useState(()=>read('safeher-language','English'))
  const [dark,setDark]=useState(()=>read('safeher-theme','light')==='dark')
  const [profile,setProfile]=useState(()=>readPrivate('safeher-profile',{name:'Demo User',email:'demo@safeher.test',phone:'',organization:''}))
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.lang=language==='Amharic'?'am':'en'},[dark,language])
  return <LanguageContext.Provider value={{language,setLanguage}}><ThemeContext.Provider value={{dark,setDark}}><ProfileContext.Provider value={{profile,setProfile}}><BrowserRouter><Routes>
    <Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/services" element={<Services/>}/><Route path="/how-it-works" element={<How/>}/><Route path="/guidelines" element={<Guidelines/>}/><Route path="/contact" element={<Contact/>}/><Route path="/privacy" element={<Privacy/>}/><Route path="/terms" element={<Terms/>}/><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/>
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/><Route path="/dashboard/emergency" element={<ProtectedRoute><Emergency/></ProtectedRoute>}/><Route path="/dashboard/contacts" element={<ProtectedRoute><Contacts/></ProtectedRoute>}/><Route path="/dashboard/location" element={<ProtectedRoute><LocationSharing/></ProtectedRoute>}/><Route path="/dashboard/check-in" element={<ProtectedRoute><CheckIn/></ProtectedRoute>}/><Route path="/dashboard/reports" element={<ProtectedRoute><Reports/></ProtectedRoute>}/><Route path="/dashboard/safety" element={<ProtectedRoute><SafetyInformation/></ProtectedRoute>}/><Route path="/dashboard/notifications" element={<ProtectedRoute><Notifications/></ProtectedRoute>}/><Route path="/dashboard/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>}/><Route path="/dashboard/settings" element={<ProtectedRoute><Settings/></ProtectedRoute>}/><Route path="/admin" element={<ProtectedRoute><AdminDashboard/></ProtectedRoute>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes></BrowserRouter></ProfileContext.Provider></ThemeContext.Provider></LanguageContext.Provider>
}
