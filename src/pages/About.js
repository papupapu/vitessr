import { Link } from 'react-router-dom'

function About() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>About Page</h1>
      <p>This is a server-side rendered React application built with:</p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        <li>⚡ Vite</li>
        <li>⚛️ React 19</li>
        <li>🚀 Express SSR</li>
        <li>🎨 SASS</li>
        <li>🧭 React Router 7</li>
      </ul>
      <nav style={{ marginTop: '2rem' }}>
        <Link to="/">Back to Home</Link>
      </nav>
    </div>
  )
}

export default About
