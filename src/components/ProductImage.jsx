const fallback = "/missing_files.svg";

export default function ProductImage({ src, alt, ...props }) {
  return (
    <img
      {...props}
      alt={alt}
      src={src || fallback}
      referrerPolicy="no-referrer"
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute("src") !== fallback)
          currentTarget.src = fallback;
      }}
    />
  );
}
