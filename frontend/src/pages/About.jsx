import usePageTitle from '../usePageTitle.js'

export default function About() {
  usePageTitle('About')
  return (
    <article className="card">
      <h1>About stoX</h1>
      <p>
        stoX is a stocks portfolio manager. It keeps all your holdings in one place, for the
        US market (USD) and the Saudi exchange, Tadawul (SAR).
      </p>
      <h2>What you can do</h2>
      <ul>
        <li>Search for a stock by ticker or company name and add a purchase, including fractional US shares such as 0.5 (Saudi shares are whole).</li>
        <li>See your holdings in the main portfolio, or only the US or only the Saudi stocks.</li>
        <li>Buy the same stock again and see the average buy price recalculated.</li>
        <li>Search, sort, edit and delete your holdings.</li>
        <li>Open a holding to see its details.</li>
        <li>See summary cards, an allocation chart and a profit/loss chart for the portfolio on screen.</li>
        <li>Show the amounts in US dollars or Saudi riyals, or keep each market in its own currency.</li>
        <li>Switch between a dark and a light theme.</li>
      </ul>
      <h2>How it is built</h2>
      <p>
        The pages are built with React and React Router, and Firebase Authentication provides the
        login. A PHP API stores the holdings in a
        MariaDB database and fetches prices: Finnhub for US stocks and Sahmk for Saudi stocks
        (Saudi prices are delayed about 15 minutes on the free plan). The app began as a Java
        desktop project for CPIT-252 and was rebuilt for CPIT-405.
      </p>
    </article>
  )
}
