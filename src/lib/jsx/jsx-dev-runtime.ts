/** Същото като jsx-runtime.ts, но за `npm run dev`. */
import * as React from "react/jsx-dev-runtime";
import { withKeptTogether } from "./shared";

export type { JSX } from "react";
export const Fragment = React.Fragment;

export const jsxDEV: typeof React.jsxDEV = (type, props, key, isStatic, source, self) =>
  React.jsxDEV(type, withKeptTogether(type, props), key, isStatic, source, self);
