"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <div className="page lost"><h1>That did not start</h1><p>Your bookings are safe. Try the page again.</p><button className="btn" onClick={reset}>Try again</button></div>; }
