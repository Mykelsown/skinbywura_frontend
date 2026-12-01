// Product photos come from the owner's catalogue. If a file is missing or the path is empty,
// show a neutral placeholder instead of the browser's broken-image icon.
const PLACEHOLDER = "/images/placeholder.svg";

export default function ProductImage({ src, alt, ...rest }) {
  return (
    <img
      src={src || PLACEHOLDER}
      alt={alt}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(PLACEHOLDER)) e.currentTarget.src = PLACEHOLDER;
      }}
      {...rest}
    />
  );
}
