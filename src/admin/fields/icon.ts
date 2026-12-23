import type { SelectField } from "@sveltia/cms";
import { ICONS } from "../../lib/icons.ts";

type IconFieldOptions = {
    name: string;
    label: string;
    variant?: "line" | "fill";
    required?: boolean;
};

export function iconField({ name, label, variant, required }: IconFieldOptions): SelectField {
    return {
        name,
        label,
        widget: "select",
        options: Object.keys(ICONS).filter((icon) => !variant || icon.endsWith(`-${variant}`)),
        required,
    };
}
