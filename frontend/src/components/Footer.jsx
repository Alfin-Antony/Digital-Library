import "./Layout.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-info">
          <h3>📚 Digital Library</h3>
          <p>Your ultimate gateway to thousands of shared literary works, records, and catalogs.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {currentYear} Digital Library Hub. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;