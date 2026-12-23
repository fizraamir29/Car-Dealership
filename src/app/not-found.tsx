import Link from "next/link";
export default function NotFound() { return <div className="page lost"><div className="lamps" aria-hidden><i /><i /></div><h1>Nothing on this road</h1><p>The page you wanted is not here. The car may be sold, or the link has a typo.</p><Link className="btn" href="/cars">See the cars</Link></div>; }
