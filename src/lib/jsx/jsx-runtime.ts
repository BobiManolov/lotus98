/**
 * Всеки HTML елемент в сайта минава оттук (jsxImportSource в tsconfig.json) и получава неделими интервали
 * между число и мярка. Така никоя страница не ги слага на ръка. Правилата са в src/lib/typography.ts.
 */
import * as React from "react/jsx-runtime";
import { withKeptTogether } from "./shared";

export type { JSX } from "react";
export const Fragment = React.Fragment;

export const jsx: typeof React.jsx = (type, props, key) => React.jsx(type, withKeptTogether(type, props), key);
export const jsxs: typeof React.jsxs = (type, props, key) => React.jsxs(type, withKeptTogether(type, props), key);
