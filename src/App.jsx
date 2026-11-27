import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import './App.css'

const navItems = [
  { label: 'Dashboard', icon: 'grid', target: 'overview' },
  { label: 'Students', icon: 'users', target: 'students' },
  { label: 'Classes', icon: 'book', target: 'classes' },
  { label: 'Attendance', icon: 'calendar', target: 'attendance' },
  { label: 'Reports', icon: 'chart', target: 'reports' },
]

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a14.5 14.5 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 3-.4" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function LoginScreen({ error, onError }) {
  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!supabase) return
    if (mode === 'signup' && password !== confirmPassword) {
      onError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    onError('')
    setSuccessMessage('')
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
        if (signUpError) {
          onError(signUpError.message)
        } else if (!data.session) {
          setSuccessMessage('Account created. Check your email to confirm your address, then sign in.')
          setMode('login')
          setPassword('')
          setConfirmPassword('')
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) onError(signInError.message)
      }
    } catch (authError) {
      onError(authError instanceof Error ? authError.message : 'Unable to complete your request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setPassword('')
    setConfirmPassword('')
    setSuccessMessage('')
    onError('')
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <a className="brand auth-brand" href="#login">
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>ed<span className="brand-accent">space</span></span>
        </a>
        <div className="auth-showcase-content">
          <span className="auth-kicker"><span /> SCHOOL MANAGEMENT, SIMPLIFIED</span>
          <h1>Make room for<br />better learning.</h1>
          <p>One calm, connected place to support every student and help your school community thrive.</p>
          <div className="auth-preview-card">
            <div className="preview-heading"><span className="preview-mark">e</span><span>School overview</span><span className="preview-live"><i /> Live</span></div>
            <div className="preview-number">1,248 <span>students</span></div>
            <div className="preview-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="preview-footer"><span>More time for what matters</span><span>↗ 8.2%</span></div>
          </div>
        </div>
        <div className="auth-showcase-footer"><span>Thoughtfully designed for school teams.</span><span>© 2026 Edspace</span></div>
        <span className="auth-orb auth-orb-one" /><span className="auth-orb auth-orb-two" />
      </section>

      <section className="auth-panel" id="login">
        <div className="auth-form-wrap">
          <a className="brand auth-mobile-brand" href="#login">
            <span className="brand-mark"><span /><span /><span /><span /></span>
            <span>ed<span className="brand-accent">space</span></span>
          </a>
          <div className="auth-heading">
            <span className="auth-welcome">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
            <h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
            <p>{mode === 'login' ? 'Enter your school email and password to continue.' : 'Create an account to access your school workspace.'}</p>
          </div>
          {!isSupabaseConfigured && (
            <div className="auth-alert" role="alert">Supabase is not configured. Add the project URL and publishable key to your environment file.</div>
          )}
          {error && <div className="auth-alert" role="alert">{error}</div>}
          {successMessage && <div className="auth-success" role="status">{successMessage}</div>}
          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <label htmlFor="signup-name">Full name</label>
                <input
                  autoComplete="name"
                  id="signup-name"
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your name"
                  required
                  value={fullName}
                />
              </>
            )}
            <label htmlFor="login-email">Email address</label>
            <input
              autoComplete="email"
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@school.edu"
              required
              type="email"
              value={email}
            />
            <div className="password-label-row">
              <label htmlFor="login-password">Password</label>
            </div>
            <div className="password-input-wrap">
              <input
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                id="login-password"
                minLength={mode === 'signup' ? 6 : undefined}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                type="button"
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
            {mode === 'signup' && (
              <>
                <label htmlFor="confirm-password">Confirm password</label>
                <div className="password-input-wrap">
                  <input
                    autoComplete="new-password"
                    id="confirm-password"
                    minLength={6}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your password again"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                  />
                </div>
              </>
            )}
            <button className="auth-submit" disabled={!isSupabaseConfigured || isSubmitting} type="submit">
              {isSubmitting ? (mode === 'login' ? 'Signing in…' : 'Creating account…') : (mode === 'login' ? 'Sign in' : 'Create account')}
            </button>
          </form>
          <p className="auth-account-note">
            {mode === 'login' ? 'Need an account? ' : 'Already have an account? '}
            <button className="auth-mode-toggle" onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')} type="button">
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
          <div className="auth-security-note"><span>◈</span> Your school data is private and secure.</div>
        </div>
      </section>
    </main>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [authError, setAuthError] = useState('')
  const [students, setStudents] = useState([])
  const [studentsLoading, setStudentsLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All students')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date()).toUpperCase()
  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Administrator'
  const firstName = userName.split(/[.\s_-]/)[0]
  const userInitials = userName.split(/[.\s_-]/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  useEffect(() => {
    if (!supabase) return undefined

    let isMounted = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user ?? null)
        setAuthLoading(false)
      }
    })

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) setAuthError(error.message)
        setUser(data.session?.user ?? null)
        setAuthLoading(false)
      })
      .catch((error) => {
        if (!isMounted) return
        setAuthError(error instanceof Error ? error.message : 'Unable to restore your session.')
        setAuthLoading(false)
      })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !supabase) return undefined

    let isMounted = true

    async function fetchStudents() {
      setStudentsLoading(true)

      try {
        const { data, error } = await supabase
          .from('students')
          .select('*')
          .order('created_at', { ascending: false })

        if (!isMounted) return

        if (error) {
          setAuthError(error.message)
          return
        }

        const formattedStudents = data.map((student) => ({
          id: student.student_id,
          dbId: student.id,
          name: student.name,
          email: student.email,
          grade: student.grade,
          className: student.class_name,
          status: student.status,
          color: student.color || 'purple',
        }))

        setStudents(formattedStudents)
        setAuthError('')
      } catch (error) {
        if (isMounted) {
          setAuthError(error instanceof Error ? error.message : 'Unable to load students.')
        }
      } finally {
        if (isMounted) setStudentsLoading(false)
      }
    }

    fetchStudents()

    return () => {
      isMounted = false
    }
  }, [user])

  const filteredStudents = useMemo(() => students.filter((student) => {
    const matchesSearch = `${student.name} ${student.email} ${student.id} ${student.className}`
      .toLowerCase()
      .includes(search.toLowerCase())
    return matchesSearch && (statusFilter === 'All students' || student.status === statusFilter)
  }), [students, search, statusFilter])
  const gradeDistribution = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map((grade) => {
    const count = students.filter((student) => student.grade === grade).length
    return { grade, count, percentage: students.length ? Math.round((count / students.length) * 100) : 0 }
  })
  const gradeColors = ['#796ae6', '#64a7df', '#eea264', '#68b98a']
  const enrollmentBackground = students.length
    ? `conic-gradient(${gradeDistribution.map((grade, index, distribution) => {
      const start = distribution.slice(0, index).reduce((total, item) => total + item.percentage, 0)
      return `${gradeColors[index]} ${start}% ${start + grade.percentage}%`
    }).join(', ')})`
    : '#f0f1f5'

  function navigate(item) {
    setActiveNav(item.label)
    setMobileNavOpen(false)
    document.getElementById(item.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function addStudent(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = formData.get('name')?.trim()
    const email = formData.get('email')?.trim()
    const grade = formData.get('grade')
    const className = formData.get('className')?.trim().toUpperCase()

    if (!user || !supabase) {
      setAuthError('Please sign in before adding a student.')
      return
    }

    if (!name || !email || !grade || !className) {
      setAuthError('Please complete all student details.')
      return
    }

    setAuthError('')

    const newStudent = {
      student_id: `STU-${Date.now()}`,
      name,
      email,
      grade,
      class_name: className,
      status: 'Active',
      color: 'purple',
      created_by: user.id,
    }

    setStudentsLoading(true)
    try {
      const { data, error } = await supabase
        .from('students')
        .insert([newStudent])
        .select()
        .single()

      if (error) {
        console.error('Supabase error:', error)
        setAuthError(`Unable to save student: ${error.message}`)
        return
      }

      const formattedStudent = {
        id: data.student_id,
        dbId: data.id,
        name: data.name,
        email: data.email,
        grade: data.grade,
        className: data.class_name,
        status: data.status,
        color: data.color || 'purple',
      }

      setStudents((current) => [formattedStudent, ...current])
      setIsModalOpen(false)
      setSearch('')
      setStatusFilter('All students')
      form.reset()
    } catch (error) {
      console.error('Supabase error:', error)
      setAuthError(`Unable to save student: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
    } finally {
      setStudentsLoading(false)
    }
  }

  async function signOut() {
    if (!supabase) return
    try {
      const { error } = await supabase.auth.signOut()
      if (error) setAuthError(error.message)
      else {
        setStudents([])
        setStudentsLoading(false)
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.')
    }
  }

  if (authLoading) {
    return <main className="auth-loading"><span className="loading-spinner" /><span>Loading your school workspace…</span></main>
  }

  if (!user) {
    return <LoginScreen error={authError} onError={setAuthError} />
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#overview" onClick={() => setActiveNav('Dashboard')}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>ed<span className="brand-accent">space</span></span>
        </a>

        <div className="school-switcher">
          <div className="school-avatar">W</div>
          <div className="school-copy"><strong>Westlake High</strong><span>School admin</span></div>
          <span className="switch-chevron">⌄</span>
        </div>

        <p className="nav-caption">MENU</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              className={`nav-item ${activeNav === item.label ? 'nav-item-active' : ''}`}
              key={item.label}
              onClick={() => navigate(item)}
              type="button"
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.label === 'Students' && <span className="nav-count">{students.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">?</span>
            <strong>Need a hand?</strong>
            <p>Visit our help center to learn more.</p>
            <button type="button">Get support <Icon name="chevron" size={14} /></button>
          </div>
          <button className="profile-button" onClick={signOut} title="Sign out" type="button">
            <span className="profile-avatar">{userInitials}</span>
            <span className="profile-copy"><strong>{userName}</strong><span>{user.email}</span></span>
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label="Toggle navigation" onClick={() => setMobileNavOpen(!mobileNavOpen)}>
            <Icon name="menu" />
          </button>
          <div className="breadcrumbs"><span>Pages</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <label className="global-search">
              <Icon name="search" size={18} />
              <input aria-label="Search" placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" type="button" aria-label="Notifications">
              <Icon name="bell" size={19} /><i />
            </button>
            <span className="topbar-avatar">{userInitials}</span>
          </div>
        </header>

        <div className="page-content">
          {authError && <div className="auth-alert dashboard-auth-alert" role="alert">{authError}<button onClick={() => setAuthError('')} type="button">Dismiss</button></div>}
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{today}</p>
              <h1>Good morning, {firstName} <span className="wave">✦</span></h1>
              <p className="welcome-subtitle">Here’s what’s happening at your school today.</p>
            </div>
            <button className="button button-primary" type="button" onClick={() => setIsModalOpen(true)}>
              <Icon name="plus" size={18} /> Add new student
            </button>
          </section>

          <section className="stats-grid" aria-label="School statistics">
            <article className="stat-card">
              <div className="stat-top"><span>Total students</span><span className="stat-icon stat-violet"><Icon name="users" size={18} /></span></div>
              <strong className="stat-value">{students.length.toLocaleString()}</strong>
              <div className="stat-foot"><span className="trend-up"><Icon name="arrow" size={13} /> 8.2%</span><span>vs last semester</span></div>
              <div className="sparkline spark-purple"><span /><span /><span /><span /><span /><span /><span /><span /></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Teaching staff</span><span className="stat-icon stat-blue"><Icon name="users" size={18} /></span></div>
              <strong className="stat-value">64</strong>
              <div className="stat-foot"><span className="trend-up"><Icon name="arrow" size={13} /> 4.5%</span><span>vs last semester</span></div>
              <div className="sparkline spark-blue"><span /><span /><span /><span /><span /><span /><span /><span /></div>
            </article>
            <article className="stat-card" id="classes">
              <div className="stat-top"><span>Active classes</span><span className="stat-icon stat-orange"><Icon name="book" size={18} /></span></div>
              <strong className="stat-value">32</strong>
              <div className="stat-foot"><span className="trend-neutral">No change</span><span>from last semester</span></div>
              <div className="sparkline spark-orange"><span /><span /><span /><span /><span /><span /><span /><span /></div>
            </article>
            <article className="stat-card" id="attendance">
              <div className="stat-top"><span>Attendance rate</span><span className="stat-icon stat-green"><Icon name="calendar" size={18} /></span></div>
              <strong className="stat-value">94.8<span className="stat-percent">%</span></strong>
              <div className="stat-foot"><span className="trend-up"><Icon name="arrow" size={13} /> 1.8%</span><span>vs last month</span></div>
              <div className="sparkline spark-green"><span /><span /><span /><span /><span /><span /><span /><span /></div>
            </article>
          </section>

          <section className="insights-grid" id="reports">
            <article className="panel attendance-panel">
              <div className="panel-heading">
                <div><h2>Attendance overview</h2><p>Daily attendance this week</p></div>
                <button className="select-button" type="button">This week <span>⌄</span></button>
              </div>
              <div className="chart-legend"><span><i className="legend-present" /> Present</span><span><i className="legend-absent" /> Absent</span></div>
              <div className="chart-area">
                <div className="chart-y-labels"><span>1,200</span><span>900</span><span>600</span><span>300</span><span>0</span></div>
                <div className="bar-chart">
                  {[['Mon', 82, 11], ['Tue', 94, 8], ['Wed', 77, 17], ['Thu', 89, 10], ['Fri', 68, 13], ['Sat', 35, 7], ['Sun', 20, 4]].map(([day, present, absent]) => (
                    <div className="bar-group" key={day}>
                      <div className="bar-stack"><span className="bar-present" style={{ height: `${present}%` }} /><span className="bar-absent" style={{ height: `${absent}%` }} /></div>
                      <span className="bar-label">{day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
            <article className="panel enrollment-panel">
              <div className="panel-heading">
                <div><h2>Enrollment</h2><p>Student distribution</p></div>
                <button className="more-button" type="button" aria-label="More enrollment options">···</button>
              </div>
              <div className="donut-wrap"><div className="donut-chart" style={{ background: enrollmentBackground }}><div className="donut-center"><strong>{students.length.toLocaleString()}</strong><span>Students</span></div></div></div>
              <div className="grade-legend">
                {gradeDistribution.map((grade, index) => (
                  <div key={grade.grade}><i className={`grade-dot ${['dot-violet', 'dot-blue', 'dot-orange', 'dot-green'][index]}`} /><span>{grade.grade}</span><strong>{grade.count} <small>{grade.percentage}%</small></strong></div>
                ))}
              </div>
            </article>
          </section>

          <section className="panel students-panel" id="students">
            <div className="panel-heading students-heading">
              <div><h2>Student directory</h2><p>Manage and view all enrolled students</p></div>
              <button className="button button-outline" type="button" onClick={() => setIsModalOpen(true)}><Icon name="plus" size={17} /> Add student</button>
            </div>
            <div className="table-toolbar">
              <label className="table-search"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students..." /></label>
              <div className="table-actions">
                <select aria-label="Filter by student status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option>All students</option><option>Active</option><option>Inactive</option>
                </select>
                <button className="button button-outline filter-button" type="button" onClick={() => { setSearch(''); setStatusFilter('All students') }}>Reset</button>
              </div>
            </div>
            <div className="table-scroll">
              <table>
                <thead><tr><th><input type="checkbox" aria-label="Select all students" /></th><th>STUDENT</th><th>STUDENT ID</th><th>GRADE / CLASS</th><th>STATUS</th><th /></tr></thead>
                <tbody>
                  {studentsLoading ? (
                    <tr>
                      <td colSpan="6" className="empty-state">Loading students...</td>
                    </tr>
                  ) : filteredStudents.length > 0 ? filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td><input type="checkbox" aria-label={`Select ${student.name}`} /></td>
                      <td><div className="student-cell"><span className={`student-avatar avatar-${student.color}`}>{student.name.split(' ').map((part) => part[0]).join('')}</span><span><strong>{student.name}</strong><small>{student.email}</small></span></div></td>
                      <td className="student-id">{student.id}</td>
                      <td><strong className="grade-name">{student.grade}</strong><span className="class-name">{student.className}</span></td>
                      <td><span className={`status-pill status-${student.status.toLowerCase()}`}><i />{student.status}</span></td>
                      <td><button className="row-more" type="button" aria-label={`More options for ${student.name}`}>···</button></td>
                    </tr>
                  )) : (
                    <tr>
                      <td className="empty-state" colSpan="6">{students.length === 0 ? 'No students yet. Add a student to get started.' : 'No students match your search.'}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span><div><button type="button" disabled>Previous</button><button type="button" disabled>Next</button></div></div>
          </section>
          <footer className="page-footer"><span>© 2025 Edspace. All rights reserved.</span><span>Made for better learning <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false) }}>
          <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading"><div><h2 id="modal-title">Add a new student</h2><p>Enter the student’s details to add them to your directory.</p></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={() => setIsModalOpen(false)}><Icon name="close" size={19} /></button></div>
            <form onSubmit={addStudent}>
              <label>Full name<input name="name" placeholder="e.g. Alex Morgan" required /></label>
              <label>Email address<input name="email" type="email" placeholder="student@school.edu" required /></label>
              <div className="form-row"><label>Grade<select name="grade" defaultValue="Grade 9"><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option></select></label><label>Class<input name="className" placeholder="e.g. 9-A" required /></label></div>
              <div className="modal-actions"><button className="button button-outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</button><button className="button button-primary" type="submit"><Icon name="plus" size={17} /> Add student</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
