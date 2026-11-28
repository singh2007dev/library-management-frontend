function Card({ children, className = "" }) {
  return (
    <div className={`surface-card ${className}`}>
      {children}
    </div>
  );
}

export default Card;
