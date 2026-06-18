export default function MenuItemCard({ item }) {
  const { name, description, price, imageUrl } = item;

  return (
    <div className="card">
      {imageUrl ? (
        <img
          className="card-img"
          src={imageUrl}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="card-img-placeholder">No image yet</div>
      )}
      <h3>{name}</h3>
      <p>{description}</p>
      <span className="price">${Number(price).toFixed(2)}</span>
    </div>
  );
}
