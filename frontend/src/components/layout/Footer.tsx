
export default function Footer() {
  return (
    <footer className="site-footer" id="about">
      <div>
        <a href="#" className="brand">
          resq<span>.</span>
        </a>
        <p>Technology for coordinated disaster response.</p>
      </div>

      <div className="footer-note">
        <p>ResQ Live — Independent portfolio project.</p>
        <p>
          Demonstration platform. For real emergencies
          in India, call 112.
        </p>
        <small>© {new Date().getFullYear()} ResQ Live</small>
      </div>
    </footer>
  )
}
