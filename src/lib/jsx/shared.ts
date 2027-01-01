import { keepTogetherChildren } from "@/lib/typography";

/** Тук текстът е данни, а не изречение за четене. */
const SKIP = new Set(["script", "style", "textarea", "option", "title"]);

type Props = { children?: unknown };

/** Само за HTML елементи: текстът в компонентите накрая също стига до такъв елемент. */
export function withKeptTogether<P>(type: unknown, props: P): P {
  if (typeof type !== "string" || SKIP.has(type)) return props;
  const children = (props as Props | null)?.children;
  if (typeof children !== "string" && !Array.isArray(children)) return props;
  return { ...props, children: keepTogetherChildren(children) };
}
