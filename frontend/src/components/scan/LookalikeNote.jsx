const KINDS = {
  brand_in_host: (brand) => `The address starts with ${brand}, but the real website is at the end of the address, not the start.`,
  brand_other_ending: (brand) => `The website uses the name "${brand}" with a different ending than the real one.`,
  typo: (brand) => `The website name is one letter away from "${brand}".`,
}

export default function LookalikeNote({ lookalike }) {
  return (
    <div className="card known-note known-note--danger">
      <span className="known-note__icon">!</span>
      <div className="known-note__body">
        <span className="known-note__title">Look-alike website: pretends to be {lookalike.brand}</span>
        <p>
          {KINDS[lookalike.kind](lookalike.brand)} Fake websites copy famous names so that people trust them. Open the
          real website by typing its name yourself.
        </p>
      </div>
    </div>
  )
}
