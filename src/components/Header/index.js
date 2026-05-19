import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import './index.css'

const Header = props => {
  const clickLogout = () => {
    Cookies.remove('jwt_token')
    const {history} = props
    history.replace('/login')
  }
  return (
    <nav className="nav-container">
      <ul>
        <Link to="/">
          <li>
            <img
              src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
              alt="website logo"
              className="website-logo"
            />
          </li>
        </Link>
      </ul>
      <ul className="routes">
        <Link to="/" className="route-text">
          <li>Home</li>
        </Link>
        <Link to="/jobs" className="route-text">
          <li>Jobs</li>
        </Link>
      </ul>
      <div>
        <button type="button" className="logout-btn" onClick={clickLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}
export default withRouter(Header)
