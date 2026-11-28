import { LibraryBig } from "lucide-react";

function Logo({ tone = "light" }) {
  return (
    <div className="brand">
      <div className="brand-mark">
        <LibraryBig size={21} />
      </div>
      <div className="brand-copy">
        <p className={`brand-title${tone === "dark" ? " brand-title--dark" : ""}`}>
          BookSphere
        </p>
        <p className={`brand-caption${tone === "dark" ? " brand-caption--dark" : ""}`}>
          Smart Library Management
        </p>
      </div>
    </div>
  );
}

export default Logo;
