import { Link } from 'react-router-dom'
import { IconGear, IconList, IconNote, IconStats } from '../components/Icons'

export default function More() {
  return (
    <div className="page">
      <h1 style={{ marginBottom: 18 }}>More</h1>
      <div className="more-list">
        <Link to="/problems"><IconList /> All problems</Link>
        <Link to="/stats"><IconStats /> Stats</Link>
        <Link to="/notebook"><IconNote /> Notebook</Link>
        <Link to="/settings"><IconGear /> Settings</Link>
      </div>
    </div>
  )
}
