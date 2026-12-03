import { CamIcon, NapIcon, OntIcon, RackIcon, ReelIcon, ToolIcon } from "./icons";
import styles from "./ProductThumb.module.css";

const ICON_BY_CATEGORY = {
  "onts & routers": OntIcon,
  "fiber cable": ReelIcon,
  "passive & connectors": NapIcon,
  cctv: CamIcon,
  "core network": RackIcon,
  "tools & consumables": ToolIcon,
};

export function iconFor(product) {
  return ICON_BY_CATEGORY[String(product.category_name ?? "").toLowerCase()] ?? NapIcon;
}

/** Product photo, or the category's icon when there is no photo. */
export default function ProductThumb({ product, colorVar, size = "sm" }) {
  const Icon = iconFor(product);
  return (
    <div className={`${styles.thumb} ${styles[size]}`} style={{ "--c": colorVar }}>
      {product.product_image ? (
        <img src={product.product_image} alt={product.product_name} />
      ) : (
        <Icon size={size === "lg" ? 72 : 24} />
      )}
    </div>
  );
}
