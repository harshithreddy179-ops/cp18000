import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page">
      <h1>Nothing here</h1>
      <p className="lede">
        That page does not exist. <Link to="/">Go to today</Link>
      </p>
    </div>
  )
}
