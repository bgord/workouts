import { createLink, type LinkComponent } from "@tanstack/react-router";
import { ChevronRight } from "../icons";
import { Gap } from "./gap";
import { Spacing } from "./spacing";

type RowVariant = "default" | "muted";

const opacity = { default: "full", muted: "high" } as const satisfies Record<RowVariant, string>;

function RowAnchor(props: { variant?: RowVariant } & React.JSX.IntrinsicElements["a"]) {
  const { variant = "default", ...rest } = props;

  return (
    <li>
      <a
        className="c-card"
        data-hover-bc="brand-500"
        data-opacity={opacity[variant]}
        data-stack="x"
        {...Spacing.surface}
        {...Gap.related}
        {...rest}
      />
    </li>
  );
}

const RowAnchorLink = createLink(RowAnchor);

export const RowLink: LinkComponent<typeof RowAnchor> = (props) => (
  <RowAnchorLink activeProps={{}} {...props} />
);

export function RowBody(props: React.JSX.IntrinsicElements["div"]) {
  return <div data-grow="1" data-stack="y" data-transform="truncate" {...Gap.inline} {...props} />;
}

export function RowTitle(props: React.JSX.IntrinsicElements["h2"]) {
  // eslint-disable-next-line jsx-a11y/heading-has-content
  return <h2 data-transform="truncate" {...props} />;
}

export function RowChevron() {
  return <ChevronRight data-color="neutral-500" data-shrink="0" data-size="sm" />;
}
