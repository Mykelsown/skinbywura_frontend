import { Link } from "react-router-dom";
import { SITE } from "../config/site.js";
import "./Legal.css";

// The wording below describes what this site actually does with data (see the backend code).
// If the site changes, for example a new analytics tool or payment provider, update this page too.

function ContactLine() {
  return SITE.contactEmail ? (
    <>email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> or use the <Link to="/contact">contact form</Link></>
  ) : (
    <>use the <Link to="/contact">contact form</Link></>
  );
}

function LegalPage({ eyebrow, title, children }) {
  return (
    <div className="section legal-page">
      <div className="container container-narrow">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="legal-updated">Last updated {SITE.legalUpdated}</p>
        {children}
      </div>
    </div>
  );
}

export function Privacy() {
  return (
    <LegalPage eyebrow="Your data" title="Privacy policy">
      <p>
        This policy explains what personal data {SITE.legalName} ("we") collects through this website, why, and
        the choices you have. We process personal data in line with the Nigeria Data Protection Act 2023.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account:</strong> your name, email address and password. Passwords are stored only as a one-way hash, so nobody can read them.</li>
        <li><strong>Orders:</strong> the delivery name, phone number, address, city, state and any notes you enter at checkout, plus what you ordered and the total.</li>
        <li><strong>Bag and wishlist:</strong> the products you save, so they follow you across devices.</li>
        <li><strong>Messages:</strong> your name, email and message when you use the contact form.</li>
        <li><strong>Technical data:</strong> your IP address is used briefly to block repeated failed sign-ins and spam, and our hosting providers may record it in security logs.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To create and run your account and keep you signed in.</li>
        <li>To process, deliver and support your orders, and to email you about them (confirmation and status updates).</li>
        <li>To reply to your messages and send password reset links you ask for.</li>
        <li>To keep the site secure and prevent abuse.</li>
      </ul>
      <p>
        The legal basis is the contract with you (your account and orders), our legitimate interest in running a
        secure shop, and legal obligations such as keeping business records. We do not sell your data or use it for
        advertising, and we only send emails about your account and orders.
      </p>

      <h2>Who else handles it</h2>
      <p>We use these service providers to run the shop. They process data only to provide their service to us:</p>
      <ul>
        <li><strong>Vercel</strong> hosts the website.</li>
        <li><strong>Render</strong> hosts our server and database.</li>
        <li><strong>Resend</strong> delivers our emails.</li>
        <li><strong>Google Fonts</strong> serves the site's typefaces, so your browser shares your IP address with Google when pages load.</li>
        <li><strong>Paystack</strong> processes card payments if you choose to pay online. Card details go directly to Paystack; we never see or store them.</li>
      </ul>
      <p>Some of these providers store data outside Nigeria. Delivery partners receive the delivery details needed to bring you your order.</p>

      <h2>Cookies</h2>
      <p>
        We use one cookie, which keeps you signed in for up to 7 days. It is strictly necessary for your account and
        bag to work. We do not use analytics or advertising cookies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account until you ask us to delete it. Order records are kept for as long as the law requires
        us to keep business records. Sign-in sessions end after 7 days and password reset links expire after one hour.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the personal data we hold about you, correct it, receive a copy, object to how we use it,
        or have it deleted (except records we must keep by law). You can change your name and password yourself in
        Settings. For anything else, <ContactLine />. If you are not satisfied with our answer, you can complain to the
        Nigeria Data Protection Commission.
      </p>

      <h2>Changes</h2>
      <p>If we change how we use your data, we will update this page and the date above.</p>
    </LegalPage>
  );
}

export function Terms() {
  return (
    <LegalPage eyebrow="The small print" title="Terms of sale and returns">
      <p>
        These terms apply when you shop at {SITE.name}
        {SITE.legalName !== SITE.name && <>, run by {SITE.legalName}</>}. By creating an account or placing an
        order you agree to them. Please also read our <Link to="/privacy">privacy policy</Link>.
      </p>

      <h2>What we sell</h2>
      <p>
        We are a retailer: we sell skincare products made by other brands. Product descriptions come from the brands
        and are for information only, not medical advice. Check the ingredients, patch test new products, and speak to
        a doctor or dermatologist if you have a skin condition or a reaction.
      </p>

      <h2>Orders</h2>
      <ul>
        <li>Placing an order sends us a request to buy. You will get an email that we received it, and another when we confirm it.</li>
        <li>We do not track stock on the website, so an item can occasionally be unavailable. If that happens we will contact you, and you will not pay for anything we cannot supply. Anything already paid for it will be refunded.</li>
        <li>Prices are in Nigerian naira and are fixed on your order at the moment you place it.</li>
        <li>Delivery costs, if any, and how to pay are explained in the payment instructions before you pay.</li>
      </ul>

      <h2>Payment</h2>
      <p>
        You pay using the method shown at checkout and in your confirmation email: bank transfer, payment on delivery,
        or card through Paystack where available. We start preparing your order once payment is confirmed.
      </p>

      <h2>Returns and refunds</h2>
      {SITE.returnsPolicy ? (
        <p className="legal-pre">{SITE.returnsPolicy}</p>
      ) : (
        <p>
          If something is wrong with your order, <ContactLine /> with your order number and we will explain your options.
        </p>
      )}
      <p>
        Nothing in these terms limits your rights under the Federal Competition and Consumer Protection Act 2018,
        including your rights when goods are faulty or not as described.
      </p>

      <h2>Your account</h2>
      <p>
        Keep your password private. You are responsible for orders placed from your account. We may suspend accounts
        used for fraud or abuse.
      </p>

      <h2>Changes and law</h2>
      <p>
        We may update these terms; the version on this page when you place an order applies to that order. These terms
        are governed by the laws of the Federal Republic of Nigeria.
      </p>

      <h2>Contact</h2>
      <p>Questions about these terms? <ContactLine />.</p>
    </LegalPage>
  );
}
