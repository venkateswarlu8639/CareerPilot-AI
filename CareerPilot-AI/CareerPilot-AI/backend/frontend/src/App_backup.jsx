
import { useState } from 'react'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const menuItems = [
    'Dashboard',
    'Resume Analyzer',
    'Job Matching',
    'Skill Gap Analysis',
    'AI Career Assistant',
    'Interview Preparation',
    'Placement Analytics'
  ]

  async function analyzeResume() {
    if (!file) {
      setError('Please select a PDF resume first.')
      return
    }

    setLoading(true)
    setError('')
    setAnalysis(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/analyze-resume',
        {
          method: 'POST',
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Resume analysis failed.')
      }

      setAnalysis(data)

    } catch (err) {
      setError(err.message || 'Unable to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>🚀 CareerPilot AI</h2>

        <nav>
          {menuItems.map((item, index) => (
            <a
              key={item}
              className={activePage === item ? 'active' : ''}
              onClick={() => setActivePage(item)}
            >
              {[
                '🏠',
                '📄',
                '💼',
                '🎯',
                '🤖',
                '🎤',
                '📊'
              ][index]} {item}
            </a>
          ))}
        </nav>

        <div className="profile">
          <h4>Student Account</h4>
          <p>Career Development</p>
        </div>
      </aside>

      <main className="main">

        <header>
          <div>
            <h1>{activePage}</h1>
            <p>Welcome to your AI-powered career assistant.</p>
          </div>
          <button className="profile-btn">My Profile</button>
        </header>

        {activePage === 'Dashboard' && (
          <>
            <section className="hero">
              <h2>Build Your Career With AI 🚀</h2>
              <p>
                Analyse your resume, discover matching jobs
                and prepare for your dream placement.
              </p>
              <button
                onClick={() => setActivePage('Resume Analyzer')}
              >
                Get Started
              </button>
            </section>

            <section className="stats">
              <div className="stat-card">
                <h3>Resume Score</h3>
                <h2>{analysis ? `${analysis.resume_score}%` : '--'}</h2>
                <p>Upload your resume to begin</p>
              </div>

              <div className="stat-card">
                <h3>Matched Jobs</h3>
                <h2>0</h2>
                <p>Jobs matching your skills</p>
              </div>

              <div className="stat-card">
                <h3>Skills Identified</h3>
                <h2>{analysis ? analysis.total_skills : 0}</h2>
                <p>Skills from your resume</p>
              </div>

              <div className="stat-card">
                <h3>Applications</h3>
                <h2>0</h2>
                <p>Track your applications</p>
              </div>
            </section>
          </>
        )}

        {activePage === 'Resume Analyzer' && (
          <section className="analyzer-panel">

            <h2>📄 AI Resume Analyzer</h2>

            <p>
              Upload your resume in PDF format to identify
              your skills and evaluate your resume.
            </p>

            <div className="upload-area">
              <span>📁</span>

              <h3>Select Your Resume</h3>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  setFile(e.target.files[0] || null)
                  setAnalysis(null)
                  setError('')
                }}
              />

              <p>
                Maximum file size: 5 MB
              </p>

              {file && (
                <p className="selected-file">
                  Selected: {file.name}
                </p>
              )}

              <button
                onClick={analyzeResume}
                disabled={loading || !file}
              >
                {loading ? 'Analyzing...' : 'Analyze Resume'}
              </button>
            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {analysis && (
              <div className="results">

                <h2>Resume Analysis Results</h2>

                <div className="result-score">
                  <h3>Resume Score</h3>
                  <h1>{analysis.resume_score}%</h1>
                </div>

                <h3>
                  Identified Skills ({analysis.total_skills})
                </h3>

                <div className="skill-list">
                  {analysis.skills_identified.length > 0
                    ? analysis.skills_identified.map(skill => (
                        <span key={skill} className="skill-tag">
                          {skill}
                        </span>
                      ))
                    : <p>No matching skills identified.</p>
                  }
                </div>

                <h3>Skills to Explore</h3>

                <div className="skill-list">
                  {analysis.missing_skills.map(skill => (
                    <span key={skill} className="missing-tag">
                      {skill}
                    </span>
                  ))}
                </div>

                <h3>Extracted Resume Text</h3>

                <pre className="extracted-text">
                  {analysis.extracted_text}
                </pre>

                <p className="success-message">
                  {analysis.message}
                </p>

              </div>
            )}

          </section>
        )}

        {activePage !== 'Dashboard' &&
         activePage !== 'Resume Analyzer' && (
          <section className="analyzer-panel">
            <h2>{activePage}</h2>
            <p>This module is coming soon. Stay tuned!</p>
          </section>
        )}

      </main>
    </div>
  )
}

export default App
