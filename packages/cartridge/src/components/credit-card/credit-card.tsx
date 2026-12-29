import type { ComponentProps, CSSProperties } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";

export interface CreditCardProps extends Omit<ComponentProps<"div">, "title"> {
  /** The bank or the card's own name */
  title: string;
  /** Address of the bank's logo in white. It takes the place of the written title. */
  logo?: string;
  /** The last digits only. There is no prop for a full number, so one is never shown. */
  lastDigits?: string | null;
  /** Whose name is on it */
  holder?: string;
  /** When it runs out, such as "06/28" */
  expires?: string;
  /** Who runs the payments, such as "Visa". Written, not drawn as a logo. */
  network?: string;
  /** A chart colour, to tell cards apart. It is darkened so the white words stay readable. */
  background?: string;
  /** `sm` is a small one for a row in a list, with only the name and the last digits */
  size?: Extract<Size, "sm" | "md">;
}

/**
 * A picture of a bank card, so people know at a glance which one they are looking at. For a
 * box to put things in, use `Card`. To list many cards, use `GridList`.
 *
 * @example
 * <CreditCard title="Everyday Rewards" lastDigits="4242" network="Visa" />
 *
 * @example
 * <CreditCard title="Travel" lastDigits="1881" holder="Sam Lee" expires="06/28" background="var(--ct-chart-7)" />
 *
 * @example
 * <CreditCard size="sm" title="Everyday Rewards" lastDigits="4242" />
 */
export function CreditCard({
  title,
  logo,
  lastDigits,
  holder,
  expires,
  network,
  background = "var(--ct-chart-1)",
  size = "md",
  className,
  style,
  ...props
}: CreditCardProps) {
  const isSmall = size === "sm";
  return (
    <div
      {...props}
      data-size={size}
      className={cx("ct-credit-card", className)}
      style={{ ...style, "--ct-credit-card-color": background } as CSSProperties}
    >
      <div className="ct-credit-card__row">
        {logo ? (
          <img className="ct-credit-card__logo" src={logo} alt={title} />
        ) : (
          <p className="ct-credit-card__title">{title}</p>
        )}
        {!isSmall && (
          <svg
            className="ct-credit-card__contactless"
            viewBox="0 0 20 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 9a7 7 0 0 1 0 6M7 6a13 13 0 0 1 0 12M12 3a19 19 0 0 1 0 18" />
          </svg>
        )}
      </div>
      <div className="ct-credit-card__row">
        <div className="ct-credit-card__details">
          {!isSmall && (holder || expires) && (
            <p className="ct-credit-card__small">
              {holder && <span className="ct-credit-card__holder">{holder}</span>}
              {expires && <span>{expires}</span>}
            </p>
          )}
          {lastDigits && (
            <p
              className="ct-credit-card__digits"
              role="img"
              aria-label={`Ends in ${lastDigits}`}
            >
              •••• {lastDigits}
            </p>
          )}
        </div>
        {!isSmall && network && <p className="ct-credit-card__network">{network}</p>}
      </div>
    </div>
  );
}
