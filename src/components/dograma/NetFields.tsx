"use client";

import { DOGRAMA_PRICES, type NetType } from "@/content/dogramaPrices";
import { NET_HINTS, NET_LABELS } from "@/content/dogramaTexts";
import { netRange, NETS_WITH_FRAME_40 } from "@/lib/dogramaCalc";
import type { Issue, NetForm } from "@/lib/dogramaForm";
import { Check, SelectField } from "./fields";

/** Вид комарник и екстрите му – общо за прозорец и за „Само добавки“. */
export function NetFields<T extends NetForm>({
  net,
  types,
  optional,
  label = "Вид комарник",
  issue,
  onChange,
}: {
  net: T;
  types: NetType[];
  /** Дали може да се избере „Без комарник“. */
  optional?: boolean;
  label?: string;
  issue?: Issue;
  onChange: (net: T) => void;
}) {
  const range = net.type ? netRange(DOGRAMA_PRICES, net.type) : null;
  return (
    <>
      <SelectField
        label={label}
        issue={issue}
        value={net.type}
        onChange={(type) =>
          onChange({ ...net, type: type as NetType | "", springHinges: false, frame25: false, frame40: false })
        }
        hint={net.type && range ? `${NET_HINTS[net.type]} Прави се до ${range.maxWidth} × ${range.maxHeight} мм.` : undefined}
      >
        {optional ? <option value="">Без комарник</option> : null}
        {types.map((t) => (
          <option key={t} value={t}>
            {NET_LABELS[t]}
          </option>
        ))}
      </SelectField>
      {net.type === "door" ? (
        <Check
          checked={net.springHinges}
          onChange={(springHinges) => onChange({ ...net, springHinges })}
          title="С напрегнати панти"
          text="Пружина затваря комарника сама след всяко отваряне."
        />
      ) : null}
      {net.type === "door" ? (
        <Check
          checked={net.frame25}
          onChange={(frame25) => onChange({ ...net, frame25 })}
          title="С каса 25/17 мм"
          text="Рамка за комарника, когато няма към какво да се закрепи."
        />
      ) : null}
      {net.type && NETS_WITH_FRAME_40.includes(net.type) ? (
        <Check
          checked={net.frame40}
          onChange={(frame40) => onChange({ ...net, frame40 })}
          title="С каса 40/20 мм"
          text="По-широка рамка за комарника, когато няма към какво да се закрепи."
        />
      ) : null}
    </>
  );
}
